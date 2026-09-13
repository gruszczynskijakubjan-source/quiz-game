# 0004 — Frontend state management: Zustand + TanStack Query over Redux

**Status**: Accepted
**Date**: 2026-09-13

## Context

The frontend ([03-libraries-and-tooling.md §4](../03-libraries-and-tooling.md#4-frontend)) has two distinctly different kinds of state to manage: live game state pushed over WebSocket (buzzer queue, question phase, scores) and request/response data fetched via tRPC (quiz lists, theme catalog). It must stay simple enough to keep the "fireworks" (animation-heavy UI) goal tractable.

## Decision

**Zustand** for client-side game state, fed by a thin Socket.IO event adapter; **TanStack Query** for tRPC-fetched server state. The two are kept as separate mechanisms rather than unified into one store.

## Consequences

- Substantially less boilerplate than Redux/RTK for the game-state store, while keeping it explicit and testable (separate stores per concern, e.g. session store vs. lobby-UI store).
- The request/response vs. event-stream split is visible in the code rather than papered over — a deliberate choice, since conflating "data I fetched" with "data that was just pushed at me" tends to produce subtle staleness bugs in exactly this kind of realtime app.
- Requires developers to know which of the two mechanisms owns a given piece of state; mitigated by the split being drawn along a clear, memorable line (WS-pushed vs. tRPC-fetched) rather than case-by-case judgment calls.
