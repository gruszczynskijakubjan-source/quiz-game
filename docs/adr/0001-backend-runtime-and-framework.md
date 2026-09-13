# 0001 — Backend runtime and framework: Node.js + NestJS

**Status**: Accepted
**Date**: 2026-09-13

## Context

The project needs a backend that runs unmodified in both LAN mode and hosted mode ([00-assumptions.md §2.1](../00-assumptions.md#21-deployment--availability)), supports fast realtime WebSocket interaction, and — as a portfolio piece — must make SOLID/clean-architecture discipline easy to demonstrate rather than easy to accidentally violate. [01-technology-stack.md](../01-technology-stack.md) evaluated four stacks: TypeScript/Node, .NET/C#, Python, and Elixir/Phoenix.

## Decision

Node.js with TypeScript, using **NestJS** as the application framework (on a Fastify adapter, not Express directly).

## Consequences

- One language across backend and frontend, enabling the shared-contracts approach in [03-libraries-and-tooling.md](../03-libraries-and-tooling.md) and [ADR 0003](0003-api-contract-layer.md).
- NestJS's built-in Dependency Injection and module system directly enforce the layering shown in [c4/02-containers.md](../c4/02-containers.md) and [c4/03-components-game-engine.md](../c4/03-components-game-engine.md) — a new contributor is guided toward the right structure by the framework, not just by convention.
- Gives up the concurrency/fault-isolation properties BEAM processes provide for free (per-session crash isolation, trivial horizontal PubSub) — accepted explicitly; see [ADR 0002](0002-realtime-transport.md) and [02-backend-frontend-split-elixir-vs-typescript.md](../02-backend-frontend-split-elixir-vs-typescript.md) for the full tradeoff analysis that led here.
- Session isolation must be modeled explicitly in application code (`GameSessionRegistry`, see `apps/backend/src/game/application/game-session-registry.ts`) rather than inherited from the runtime.
