# API surface

Resolves gap #4 from [05-architecture-gaps.md](05-architecture-gaps.md). Names the actual procedures/events implied elsewhere in the docs, split by transport per [c4/02-containers.md](c4/02-containers.md): tRPC for request/response "administrative" operations, Socket.IO events for the realtime channel. Shapes reference the entities in [06-data-model.md](06-data-model.md) and the schemas in `packages/contracts`.

## 1. tRPC routers

| Router.procedure | Input | Output | Notes |
|---|---|---|---|
| `quiz.create` | `{ title, themeId? }` | `Quiz` | `themeId` defaults to `DEFAULT_THEME_ID` ("astra-signal") if omitted |
| `quiz.addRound` | `{ quizId, gameModeId, modeConfig }` | `Round` | `modeConfig` validated against the Zod schema registered for `gameModeId` (see [04-game-modes-catalog.md §4](04-game-modes-catalog.md#4-mode-plugin-architecture)) |
| `quiz.addQuestion` | `{ roundId, prompt, mediaRefs?, answerKey }` | `Question` | `answerKey` shape likewise depends on the round's `gameModeId` |
| `quiz.publish` | `{ quizId }` | `Quiz` | Marks a quiz playable; per [06-data-model.md §2](06-data-model.md#2-design-rules-that-follow-from-the-rest-of-the-docs), a published quiz referenced by any session becomes effectively immutable — further edits fork a new version rather than mutating in place (see open item in that doc) |
| `theme.upload` | `{ displayName, colors, fonts, sounds?, backgroundImageUrl? }` (the `Theme` schema minus `id`) | `Theme` | Backing implementation for the simplified theme editor from [03-libraries-and-tooling.md §6](03-libraries-and-tooling.md#6-the-theme-authoring-requirement-concretely) |
| `session.create` | `{ quizId }` | `{ session: GameSession, joinCode, moderatorReconnectToken }` | Caller becomes the initial moderator (see [09-moderator-authorization.md](09-moderator-authorization.md)) |
| `session.join` | `{ joinCode, displayName }` | `{ player: Player, reconnectToken }` | Fails with `SESSION_NOT_JOINABLE` once `status !== 'lobby'`, unless reconnecting (see below) |
| `session.rejoin` | `{ joinCode, playerId, reconnectToken }` | `{ player: Player, snapshot: SessionSnapshot }` | The tRPC-side counterpart to the `rejoin` WS handshake in [07-realtime-flow-and-resilience.md §3](07-realtime-flow-and-resilience.md#3-reconnection-strategy); returns a full state snapshot so the client can resume without waiting for the next broadcast |
| `session.assignTeam` | `{ sessionId, playerId, teamId \| null }` | `Player` | Moderator-only; `null` moves a player back to solo play |
| `session.createTeam` | `{ sessionId, name }` | `Team` | Moderator-only |
| `session.end` | `{ sessionId }` | `GameSession` | Moderator-only; sets `status = 'ended'`, `endedAt` — does not delete any row (history stays queryable) |

## 2. Socket.IO events — client → server

| Event | Payload | Emitted by | Handler behavior |
|---|---|---|---|
| `buzz` | `{}` (player identity comes from the authenticated socket) | Player | See [07-realtime-flow-and-resilience.md §1–2](07-realtime-flow-and-resilience.md#1-happy-path-buzz-in--moderator-resolution--abcd) |
| `answerAbcd` | `{ questionId, selectedOptionId }` | Player | Only accepted while `phase === 'abcdPhase'` |
| `moderator.resolveBuzz` | `{ playerId, outcome: "correct" \| "incorrect" }` | Moderator | Drives `Scoring Policy` + `Question State Machine` transition, per [c4/03-components-game-engine.md](c4/03-components-game-engine.md) |
| `moderator.overrideScore` | `{ playerId, deltaPoints, source: "manual" }` | Moderator | Always allowed, any phase — implements [00-assumptions.md §3.4 point 4](00-assumptions.md#34-game-modes--question-types) |
| `moderator.advancePhase` | `{ questionId, targetPhase }` | Moderator | Manual equivalent of an automatic `Timeout Scheduler` transition |
| `moderator.switchMode` | `{ nextRoundId }` | Moderator | Triggers the `Round Orchestrator` mode switch described in [04-game-modes-catalog.md §4](04-game-modes-catalog.md#4-mode-plugin-architecture) |
| `rejoin` | `{ playerId, reconnectToken }` | Player or moderator | The WS-level counterpart to `session.rejoin`; used when the socket reconnects but a full tRPC round trip isn't needed |

## 3. Socket.IO events — server → clients (broadcast to the session room)

| Event | Payload (contract) | Audience |
|---|---|---|
| `buzzerQueueUpdated` | `BuzzerQueueUpdatedEvent` (`packages/contracts`) | Everyone in the session room |
| `questionStateChanged` | `QuestionStateChangedEvent` | Everyone |
| `teamScoreUpdated` | `TeamScoreUpdatedEvent` | Everyone |
| `playerConnectionChanged` | `{ playerId, connectionState }` | Everyone (drives the "disconnected" badge from [07-realtime-flow-and-resilience.md §3](07-realtime-flow-and-resilience.md#3-reconnection-strategy)) |
| `roundModeChanged` | `{ roundId, gameModeId }` | Everyone (drives the frontend swapping which mode-specific UI it renders) |

## 4. Cross-cutting rule

Every server → client broadcast payload is a member of the `GameEvent` discriminated union in `packages/contracts/src/game-events.ts`. Adding a new game mode never adds a new *event type* to this union — mode-specific data rides inside `questionStateChanged`'s already-generic phase payload plus whatever the mode's own Zod schema describes, not as a one-off event. This keeps the frontend's event dispatcher a single `switch` over a closed, small set of cases regardless of how many modes exist in the catalog.
