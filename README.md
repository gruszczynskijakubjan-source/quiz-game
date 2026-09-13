# quiz-game

Live quiz/party-game platform — runs on a local LAN or hosted globally, built for clean architecture as a portfolio piece.

## Documentation map

Start with [docs/00-assumptions.md](docs/00-assumptions.md), then:

| #   | Doc                                                                                                      | Covers                                                    |
| --- | -------------------------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| 00  | [assumptions.md](docs/00-assumptions.md)                                                                 | Business & non-functional requirements — read first       |
| 01  | [technology-stack.md](docs/01-technology-stack.md)                                                       | Stack options considered                                  |
| 02  | [backend-frontend-split-elixir-vs-typescript.md](docs/02-backend-frontend-split-elixir-vs-typescript.md) | Why Node/TS over Elixir                                   |
| 03  | [libraries-and-tooling.md](docs/03-libraries-and-tooling.md)                                             | Chosen libraries, code-quality tooling                    |
| 04  | [game-modes-catalog.md](docs/04-game-modes-catalog.md)                                                   | 30 game modes + the plugin architecture behind them       |
| 05  | [architecture-gaps.md](docs/05-architecture-gaps.md)                                                     | Gap audit round 1 (resolved)                              |
| 06  | [data-model.md](docs/06-data-model.md)                                                                   | ER diagram and persistence rules                          |
| 07  | [realtime-flow-and-resilience.md](docs/07-realtime-flow-and-resilience.md)                               | Buzz-in sequence diagram + reconnection strategy          |
| 08  | [api-surface.md](docs/08-api-surface.md)                                                                 | tRPC procedures and WebSocket events                      |
| 09  | [moderator-authorization.md](docs/09-moderator-authorization.md)                                         | Who can moderate, co-hosting, handoff                     |
| 10  | [testing-strategy.md](docs/10-testing-strategy.md)                                                       | Coverage policy by layer                                  |
| 11  | [deployment.md](docs/11-deployment.md)                                                                   | LAN vs hosted deployment, env vars, migrations, CI        |
| 12  | [observability.md](docs/12-observability.md)                                                             | Logging, metrics, error tracking                          |
| 13  | [theme-schema-versioning.md](docs/13-theme-schema-versioning.md)                                         | Theme contract compatibility policy                       |
| 14  | [appendix-notes.md](docs/14-appendix-notes.md)                                                           | Accessibility, moderation, i18n, glossary                 |
| 15  | [gap-audit-round-2.md](docs/15-gap-audit-round-2.md)                                                     | Gap audit round 2 (resolved)                              |
| 16  | [content-licensing-policy.md](docs/16-content-licensing-policy.md)                                       | Copyright stance for quiz media                           |
| 17  | [session-lifecycle-and-capacity.md](docs/17-session-lifecycle-and-capacity.md)                           | Session reaping + capacity limits                         |
| 18  | [frontend-component-architecture.md](docs/18-frontend-component-architecture.md)                         | C4 level 3 for the Web Client                             |
| 19  | [upload-and-abuse-controls.md](docs/19-upload-and-abuse-controls.md)                                     | Upload validation, rate limiting                          |
| 20  | [gap-audit-round-3.md](docs/20-gap-audit-round-3.md)                                                     | Gap audit round 3 (mostly resolved; a few open)           |
| 21  | [quiz-versioning.md](docs/21-quiz-versioning.md)                                                         | Quiz immutability, forking, preview sessions              |
| 22  | [frontend-performance-baseline.md](docs/22-frontend-performance-baseline.md)                             | Device/browser support baseline, asset caching            |
| 23  | [gap-audit-round-4.md](docs/23-gap-audit-round-4.md)                                                     | Gap audit round 4 (resolved) + full requirements re-check |

Architecture (C4 diagrams): [docs/c4/README.md](docs/c4/README.md). Decision history: [docs/adr/README.md](docs/adr/README.md).

## Repository layout

```
apps/backend/       NestJS + Socket.IO API and Game Session Engine
apps/frontend/       React + Vite SPA
packages/contracts/  Shared Zod schemas (DTOs, WebSocket events, theme contract, error codes)
```

### What's implemented vs. scaffold-only

The full lobby → play → score loop is real and runs end to end against the actual backend over Socket.IO — verified manually with two browser clients (including real-time, non-fake-timer auto-timeout behavior) and covered by 68 backend tests (unit + two full-stack integration suites) and 24 frontend tests.

- **Lobby** ([apps/frontend/src/features/lobby](apps/frontend/src/features/lobby), backend in [apps/backend/src/game/application/session-lifecycle.service.ts](apps/backend/src/game/application/session-lifecycle.service.ts)) — `createSession`/`joinSession`/`createTeam`/`assignTeam`/`startGame` are real Socket.IO calls (docs/08) with server-side moderator authorization (docs/09), live-synced across every connected client via `lobbyUpdated`/`sessionStatusChanged` broadcasts.
- **Classic Quiz, fully playable** ([apps/frontend/src/features/game/modes/classic-quiz](apps/frontend/src/features/game/modes/classic-quiz), orchestrated server-side by [round-orchestrator.service.ts](apps/backend/src/game/application/round-orchestrator.service.ts)) — buzz-in → moderator accept/reject (or skip straight to ABCD/close, even with nobody buzzed in) → optional ABCD fallback, with configurable timeouts and auto-advance ([timeout-scheduler.service.ts](apps/backend/src/game/application/timeout-scheduler.service.ts), docs/00 §3.5) → scoring (base point + first-buzz bonus, tracked separately from manual moderator awards per docs/00 §3.3, both visible per-team _and_ per-player in the [Scoreboard](apps/frontend/src/shared/ui/Scoreboard.tsx)) → next question → round-complete. Every player sees who's currently answering via a theme-animated [CurrentResponderBanner](apps/frontend/src/shared/ui/CurrentResponderBanner.tsx), and buzz/correct/incorrect sounds play through a pluggable [audio strategy](apps/frontend/src/shared/audio/). `startGame` presents a two-question demo round ([demo-round.ts](apps/backend/src/game/domain/demo-round.ts)) since quiz persistence isn't wired yet (see below).
- **Quiz creator** ([apps/frontend/src/features/creator](apps/frontend/src/features/creator)) — authors questions and round timing for a Classic Quiz round, and a theme (colors, fonts, and buzz-in animation via the no-code [ThemeEditorForm](apps/frontend/src/features/creator/ThemeEditorForm.tsx), docs/03 §6), and exports both as one validated `*.quizgame.json` file (docs/21) via [export-quiz-file.ts](apps/frontend/src/features/creator/export-quiz-file.ts).
- **Theme engine** ([apps/frontend/src/theme](apps/frontend/src/theme)) — `ThemeProvider` writes a `Theme`'s tokens as CSS custom properties; buzz-in animations resolve through the [Animation Preset Registry](apps/frontend/src/theme/animation-presets.ts) (add a new preset, including a future custom in-code theme's own, by registering it in one new file); the default theme is `astra-signal` ([packages/contracts/src/themes/astra-signal.ts](packages/contracts/src/themes/astra-signal.ts)).
- **Not yet wired** (see [23-gap-audit-round-4.md](docs/23-gap-audit-round-4.md) for the full re-check): a played session isn't persisted anywhere (no database — `GameSessionRegistry` is in-memory only, per [17-session-lifecycle-and-capacity.md](docs/17-session-lifecycle-and-capacity.md)), so a session's round always comes from the hardcoded demo round rather than whatever the quiz creator exported; importing an exported quiz file back in; multi-round quizzes in the creator; and 29 of the 30 catalogued game modes (docs/04) — only Classic Quiz has a `GameModeStrategy`/`GameModeView` pair today.

## Getting started

```bash
cp .env.example .env
pnpm install
pnpm dev
```

Requires Node.js >= 20 and pnpm >= 9.
