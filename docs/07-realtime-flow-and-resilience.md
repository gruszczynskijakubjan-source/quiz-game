# Realtime flow and connection resilience

Resolves gaps #2 and #3 from [05-architecture-gaps.md](05-architecture-gaps.md). Tackled together because, as noted there, the reconnection story only makes sense once the exact message sequence — and where it can fail — is on paper.

## 1. Happy path: buzz-in → moderator resolution → ABCD

```mermaid
sequenceDiagram
    participant P1 as Player 1 (phone)
    participant P2 as Player 2 (phone)
    participant GW as Session Gateway
    participant QSM as Question State Machine
    participant BQ as Buzzer Queue
    participant SC as Scoring Policy
    participant M as Moderator (host screen)

    Note over QSM: phase = presenting
    GW->>QSM: transitionTo(buzzInPhase)
    QSM-->>GW: questionStateChanged(buzzInPhase)
    GW-->>P1: broadcast
    GW-->>P2: broadcast
    GW-->>M: broadcast

    P1->>GW: buzz
    GW->>BQ: register(P1, t)
    BQ-->>GW: accepted, rank 1
    GW-->>M: buzzerQueueUpdated([P1])
    GW-->>P1: buzzAccepted(rank 1)

    P2->>GW: buzz
    GW->>BQ: register(P2, t+120ms)
    BQ-->>GW: accepted, rank 2
    GW-->>M: buzzerQueueUpdated([P1, P2])

    M->>GW: resolveBuzz(P1, correct)
    GW->>QSM: transitionTo(moderatorResolution)
    GW->>SC: awardPoints(P1, basePoint + firstBonus)
    SC-->>GW: teamScoreUpdated
    GW-->>P1: broadcast (score update)
    GW-->>P2: broadcast (score update)
    GW->>QSM: transitionTo(closed)
    GW-->>M: questionStateChanged(closed)
```

## 2. Unhappy paths the gateway must handle explicitly

These are not hypothetical — on a LAN with phones on Wi-Fi they are routine, and the current `apps/backend/src/game/application/session.gateway.ts` scaffold only implements the happy path above.

| Scenario | Required behavior |
|---|---|
| **Double buzz** (a player's client retries the `buzz` message after a slow ack) | `BuzzerQueue.register` already returns `alreadyRegistered` rather than a second entry — the gateway must swallow this as a no-op, not surface it to the player as an error toast (see [`buzzer-queue.ts`](../apps/backend/src/game/domain/buzzer-queue.ts), already implemented this way) |
| **Buzz arrives after the question is already `closed`** | `QuestionStateMachine` rejects any Buzzer Queue registration once `phase !== 'buzzInPhase'` at the gateway level (a check to add before calling `BuzzerQueue.register` — currently missing in the scaffold, tracked as a to-do) — the player sees "too late", not silent failure |
| **Moderator override arrives mid-ABCD-timeout** | `Moderator Override Handler` (per [c4/03-components-game-engine.md](c4/03-components-game-engine.md)) always wins over `Timeout Scheduler` — the scheduler's pending timeout callback must check the question's current phase before acting, and no-op if the moderator already closed the question. This is a standard "cancel-on-manual-action" rule that the `Timeout Scheduler` component owns |
| **Two moderators resolve the same buzz simultaneously** (co-hosting, see [09-moderator-authorization.md](09-moderator-authorization.md)) | `QuestionStateMachine.transitionTo` is idempotent-safe by construction (a second `moderatorResolution → closed` call from a stale client is simply a no-op state check), but the second moderator's client should be told "already resolved by \[name\]" rather than silently ignored |
| **A player's socket drops mid-question** | See §3 below — this is the core reconnection case |

## 3. Reconnection strategy

The central design decision: **`PlayerId` is stable and survives a socket reconnect; `SocketId` does not.** A player is a row (in-memory `GameSession.players`, backed by the `PLAYER` table from [06-data-model.md](06-data-model.md)) identified by `PlayerId`; a Socket.IO connection is just the current transport for that player and is disposable.

```mermaid
sequenceDiagram
    participant P as Player (phone)
    participant GW as Session Gateway
    participant Reg as Game Session Registry

    Note over P,GW: Wi-Fi drops — socket disconnects
    GW->>Reg: markPlayerDisconnected(sessionCode, playerId)
    Reg-->>GW: player.connectionState = disconnected
    Note over Reg: player, team membership, and every past<br/>ScoreEntry are untouched — nothing is deleted

    Note over P: phone reconnects to Wi-Fi
    P->>GW: connect + rejoin(sessionCode, playerId, reconnectToken)
    GW->>Reg: validateReconnect(sessionCode, playerId, reconnectToken)
    Reg-->>GW: ok
    GW->>Reg: markPlayerConnected(sessionCode, playerId)
    GW-->>P: fullStateSnapshot (current question phase, buzzer queue, own team, current scores)
```

Concrete rules this implies:

- **A `reconnectToken` (a random value issued at join time, stored client-side in `localStorage`, not the `PlayerId` itself) is what authorizes a rejoin.** Using the bare `PlayerId` would let anyone who saw a name in the lobby hijack that player's slot; a separate unguessable token, scoped to that session, closes that hole cheaply without needing full accounts (consistent with [00-assumptions.md §4](00-assumptions.md#4-out-of-scope-for-this-version-later--doesnt-block-architecture): no persistent accounts for v1).
- **A disconnected player is never removed from their team or from the score table.** `connectionState` is a display concern (the moderator screen can show a "disconnected" badge next to their name) — it never gates whether their historical `SCORE_ENTRY` rows count. This is what "without losing players" concretely means at the data level.
- **A disconnected player's in-flight action is simply dropped, not preserved.** If they had buzzed in and then dropped before the moderator resolved it, the buzz entry (already recorded in `BuzzerQueue`) stands — the moderator can still see and resolve it even if the player is momentarily offline; if they hadn't buzzed yet, they simply missed that window, same as if they'd hesitated. No special-casing needed.
- **A grace period, not an instant kick.** `markPlayerDisconnected` starts a configurable grace timer (default e.g. 60s); only after it elapses does the moderator UI offer "remove player" as a manual action. This mirrors the timeout-configurability pattern already established for ABCD phases and Progressive Reveal penalties elsewhere in the docs, rather than inventing a new mechanism.
- **The moderator's own connection is not a special case architecturally** — a moderator is a `Player` row with `role = moderator` (see [06-data-model.md](06-data-model.md) and [09-moderator-authorization.md](09-moderator-authorization.md)) and reconnects through the exact same flow. What *is* special is what happens to in-flight moderator actions (a pending `resolveBuzz` call) while they're gone — those simply wait; nothing times out a moderator action automatically, since the whole design principle is that the moderator is the final authority.

## 4. What's still open

This document defines the contract; `apps/backend/src/game/application/session.gateway.ts` and `game-session-registry.ts` do not yet implement `markPlayerDisconnected`, `reconnectToken` issuance/validation, or the phase-check guard on `buzz`. That's implementation work against an already-settled design, not an open design question — tracked as the next coding step rather than a doc gap.
