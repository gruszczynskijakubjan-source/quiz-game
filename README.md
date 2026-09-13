# quiz-game

Live quiz/party-game platform — runs on a local LAN or hosted globally, built for clean architecture as a portfolio piece.

## Documentation map

Start with [docs/00-assumptions.md](docs/00-assumptions.md), then:

| # | Doc | Covers |
|---|---|---|
| 00 | [assumptions.md](docs/00-assumptions.md) | Business & non-functional requirements — read first |
| 01 | [technology-stack.md](docs/01-technology-stack.md) | Stack options considered |
| 02 | [backend-frontend-split-elixir-vs-typescript.md](docs/02-backend-frontend-split-elixir-vs-typescript.md) | Why Node/TS over Elixir |
| 03 | [libraries-and-tooling.md](docs/03-libraries-and-tooling.md) | Chosen libraries, code-quality tooling |
| 04 | [game-modes-catalog.md](docs/04-game-modes-catalog.md) | 30 game modes + the plugin architecture behind them |
| 05 | [architecture-gaps.md](docs/05-architecture-gaps.md) | Gap audit round 1 (resolved) |
| 06 | [data-model.md](docs/06-data-model.md) | ER diagram and persistence rules |
| 07 | [realtime-flow-and-resilience.md](docs/07-realtime-flow-and-resilience.md) | Buzz-in sequence diagram + reconnection strategy |
| 08 | [api-surface.md](docs/08-api-surface.md) | tRPC procedures and WebSocket events |
| 09 | [moderator-authorization.md](docs/09-moderator-authorization.md) | Who can moderate, co-hosting, handoff |
| 10 | [testing-strategy.md](docs/10-testing-strategy.md) | Coverage policy by layer |
| 11 | [deployment.md](docs/11-deployment.md) | LAN vs hosted deployment, env vars, migrations, CI |
| 12 | [observability.md](docs/12-observability.md) | Logging, metrics, error tracking |
| 13 | [theme-schema-versioning.md](docs/13-theme-schema-versioning.md) | Theme contract compatibility policy |
| 14 | [appendix-notes.md](docs/14-appendix-notes.md) | Accessibility, moderation, i18n, glossary |
| 15 | [gap-audit-round-2.md](docs/15-gap-audit-round-2.md) | Gap audit round 2 (resolved) |
| 16 | [content-licensing-policy.md](docs/16-content-licensing-policy.md) | Copyright stance for quiz media |
| 17 | [session-lifecycle-and-capacity.md](docs/17-session-lifecycle-and-capacity.md) | Session reaping + capacity limits |
| 18 | [frontend-component-architecture.md](docs/18-frontend-component-architecture.md) | C4 level 3 for the Web Client |
| 19 | [upload-and-abuse-controls.md](docs/19-upload-and-abuse-controls.md) | Upload validation, rate limiting |
| 20 | [gap-audit-round-3.md](docs/20-gap-audit-round-3.md) | Gap audit round 3 (mostly resolved; a few open) |
| 21 | [quiz-versioning.md](docs/21-quiz-versioning.md) | Quiz immutability, forking, preview sessions |
| 22 | [frontend-performance-baseline.md](docs/22-frontend-performance-baseline.md) | Device/browser support baseline, asset caching |

Architecture (C4 diagrams): [docs/c4/README.md](docs/c4/README.md). Decision history: [docs/adr/README.md](docs/adr/README.md).

## Repository layout

```
apps/backend/       NestJS + Socket.IO API and Game Session Engine
apps/frontend/       React + Vite SPA
packages/contracts/  Shared Zod schemas (DTOs, WebSocket events, theme contract, error codes)
```

### What's implemented vs. scaffold-only

- **Lobby** ([apps/frontend/src/features/lobby](apps/frontend/src/features/lobby)) — join-a-session UI, populates the Game Session Store. `session.create`/`session.join` (docs/08) aren't wired to a real backend endpoint yet, so it creates a local session directly — swapping that for a real tRPC call touches only this screen.
- **One example game mode, Classic Quiz** ([apps/frontend/src/features/game/modes/classic-quiz](apps/frontend/src/features/game/modes/classic-quiz), backed by [packages/contracts/src/game-modes/classic-quiz.ts](packages/contracts/src/game-modes/classic-quiz.ts)) — buzzer PlayerView + HostView, registered in the [Game Mode View Registry](apps/frontend/src/features/game/game-mode-view-registry.ts) (docs/18 §2). Adding mode #2 from the [catalog](docs/04-game-modes-catalog.md) means a new folder under `modes/`, not editing this one.
- **Quiz creator** ([apps/frontend/src/features/creator](apps/frontend/src/features/creator)) — authors questions for a Classic Quiz round and a theme (via the no-code [ThemeEditorForm](apps/frontend/src/features/creator/ThemeEditorForm.tsx), docs/03 §6), and exports both as one validated `*.quizgame.json` file (docs/21) via [export-quiz-file.ts](apps/frontend/src/features/creator/export-quiz-file.ts).
- **Theme engine** ([apps/frontend/src/theme](apps/frontend/src/theme)) — `ThemeProvider` writes a `Theme`'s tokens as CSS custom properties; the default theme is `astra-signal` ([packages/contracts/src/themes/astra-signal.ts](packages/contracts/src/themes/astra-signal.ts)).
- **Not yet wired**: importing an exported quiz file back in, real backend session/theme upload endpoints (docs/08's tRPC routers aren't implemented server-side yet — only the WebSocket `buzz` path is), and moderator authorization (the player/host toggle in `GameScreen` is a preview convenience, not the real check from docs/09).

## Getting started

```bash
cp .env.example .env
pnpm install
pnpm dev
```

Requires Node.js >= 20 and pnpm >= 9.
