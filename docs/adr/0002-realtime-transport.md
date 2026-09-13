# 0002 — Realtime transport: Socket.IO over Phoenix Channels

**Status**: Accepted
**Date**: 2026-09-13

## Context

The buzzer mode ([00-assumptions.md §3.4](../00-assumptions.md#34-game-modes--question-types)) requires near-instant broadcast of state changes to every client in a session — no polling. [02-backend-frontend-split-elixir-vs-typescript.md](../02-backend-frontend-split-elixir-vs-typescript.md) compared Phoenix Channels (which would have implied an Elixir backend) against Socket.IO on Node.

## Decision

**Socket.IO**, integrated through `@nestjs/websockets`, with one Socket.IO room per session (`session:{joinCode}`).

## Consequences

- Follows directly from [ADR 0001](0001-backend-runtime-and-framework.md)'s choice of Node/NestJS — this is the natural realtime library for that runtime, not an independent choice.
- Room-based broadcast maps cleanly onto `GameSessionRegistry` + `SessionGateway` (see `apps/backend/src/game`) and the event catalog in [08-api-surface.md](08-api-surface.md).
- Horizontal scaling (multiple backend instances) requires `@socket.io/redis-adapter` — not needed for LAN mode or a single hosted instance, deferred until session volume justifies it (see [11-deployment.md](../11-deployment.md)).
- Session isolation and reconnection handling ([07-realtime-flow-and-resilience.md](../07-realtime-flow-and-resilience.md)) are application-level responsibilities, not provided by the transport — accepted as part of [ADR 0001](0001-backend-runtime-and-framework.md)'s tradeoff.
