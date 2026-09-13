# 0003 — API contract layer: tRPC + Zod over plain REST/OpenAPI

**Status**: Accepted
**Date**: 2026-09-13

## Context

Backend and frontend are separate deployable units ([c4/02-containers.md](../c4/02-containers.md)) sharing one language ([ADR 0001](0001-backend-runtime-and-framework.md)). [03-libraries-and-tooling.md §2](../03-libraries-and-tooling.md#2-backend--frontend-contract--the-single-most-important-unifying-decision) needed a mechanism to keep their types from drifting apart — directly serving the "self-documenting code" requirement in [00-assumptions.md §2.2](../00-assumptions.md#22-code-quality).

## Decision

**tRPC** for the request/response "administrative" API ([08-api-surface.md §1](../08-api-surface.md#1-trpc-routers)), backed by **Zod** schemas living in `packages/contracts`, which double as runtime validation and static types on both sides. WebSocket events use hand-shared Zod-defined types from the same package rather than tRPC, since tRPC doesn't naturally model a pub/sub broadcast stream.

## Consequences

- Zero code generation step and zero risk of a hand-maintained frontend HTTP client drifting from the backend's actual procedures.
- Ties the frontend tightly to the backend's TypeScript types — acceptable because both live in one monorepo ([03-libraries-and-tooling.md §1](../03-libraries-and-tooling.md#1-monorepo--holds-everything-together)); would be the wrong choice for a public third-party-consumed API, which this is not (see [00-assumptions.md §4](../00-assumptions.md#4-out-of-scope-for-this-version-later--doesnt-block-architecture) — no such requirement exists for v1).
- Trades some portfolio "recognizability" (a plain REST/OpenAPI API is more universally legible at a glance) for developer velocity and stronger correctness guarantees — a deliberate bet, noted as a tradeoff in [01-technology-stack.md](../01-technology-stack.md).
- If a public API is ever required later, it would sit alongside tRPC as an additional adapter over the same `Game Session Engine`, not a replacement — the domain layer never depends on tRPC itself (Ports & Adapters, per [c4/03-components-game-engine.md](../c4/03-components-game-engine.md)).
