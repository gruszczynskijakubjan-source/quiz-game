# quiz-game

Live quiz/party-game platform — runs on a local LAN or hosted globally, built for clean architecture as a portfolio piece.

Start with the docs:

- [docs/00-assumptions.md](docs/00-assumptions.md) — project assumptions (read this first)
- [docs/c4/README.md](docs/c4/README.md) — architecture (C4 diagrams)
- [docs/01-technology-stack.md](docs/01-technology-stack.md) — stack options considered
- [docs/03-libraries-and-tooling.md](docs/03-libraries-and-tooling.md) — chosen libraries and tooling
- [docs/04-game-modes-catalog.md](docs/04-game-modes-catalog.md) — the full game-mode catalog
- [docs/05-architecture-gaps.md](docs/05-architecture-gaps.md) — known documentation/architecture gaps and their priority

## Repository layout

```
apps/backend/      NestJS + Socket.IO API and Game Session Engine
apps/frontend/      React + Vite SPA
packages/contracts/  Shared Zod schemas (DTOs, WebSocket events, theme contract)
```

## Getting started

```bash
pnpm install
pnpm dev
```

Requires Node.js >= 20 and pnpm >= 9.
