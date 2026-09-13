# Session lifecycle limits and capacity

Resolves gaps #2 and #7 from [15-gap-audit-round-2.md](15-gap-audit-round-2.md), grouped together for the same reason the original data-model/sequence/reconnection trio was: neither an automatic-reaping policy nor a capacity limit means much without the other — reaping bounds *how long* an idle session survives, capacity bounds *how many* can exist at once, and a hosted deployment needs both to have a predictable memory footprint. This closes the open question from [00-assumptions.md §5](00-assumptions.md#5-open-questions-for-future-iterations).

## 1. Automatic session reaping

`GameSessionRegistry` ([apps/backend/src/game/application/game-session-registry.ts](../apps/backend/src/game/application/game-session-registry.ts)) already has `endSession`, but nothing calls it. The registry now tracks activity and a background sweep reaps idle sessions:

- Every `GameSession` records `lastActivityAt`, refreshed on any buzz, answer, moderator action, or player connect/reconnect ([07-realtime-flow-and-resilience.md](07-realtime-flow-and-resilience.md) already tracks `connectionState` per player — `lastActivityAt` is the session-level analog).
- A session with **zero connected players** for longer than `SESSION_IDLE_TIMEOUT_MS` (configurable, see §3) is automatically ended and removed from the registry. This deliberately reuses the grace-period pattern already established for a single disconnected player in [07-realtime-flow-and-resilience.md §3](07-realtime-flow-and-resilience.md#3-reconnection-strategy) — a session-level grace period is the same idea one level up, not a new mechanism.
- Reaping only ever removes the **in-memory runtime session** (`GameSessionRegistry`'s entry) — the persisted `GAME_SESSION` row and its `SCORE_ENTRY` history ([06-data-model.md](06-data-model.md)) are untouched, so a reaped session's history remains queryable exactly like any other ended session. Reaping is a memory-management action, not a data-deletion one.
- Implemented as a `setInterval` sweep inside `GameSessionRegistry` (see the code change below) — deliberately not a distributed job scheduler, since [ADR 0002](adr/0002-realtime-transport.md) already defers horizontal scaling; a single in-process sweep is proportionate to a single-process deployment.

## 2. Capacity limits

| Limit | Default | Configurable via | Rationale |
|---|---|---|---|
| Players per session | 40 | `MAX_PLAYERS_PER_SESSION` | Comfortably covers "friends and family in a room" per [00-assumptions.md §1](00-assumptions.md#1-project-goal); far below the point where a single Socket.IO room's broadcast fan-out would need rethinking |
| Teams per session | 12 | `MAX_TEAMS_PER_SESSION` | A party-game ceiling, not a technical one — past this, team-based scoring stops being fun to follow on a shared screen anyway |
| Concurrent active sessions (hosted mode only) | 200 | `MAX_CONCURRENT_SESSIONS` | Sized for a single small hosted instance (see [11-deployment.md](11-deployment.md)); `session.create` ([08-api-surface.md](08-api-surface.md)) returns `SERVER_AT_CAPACITY` once reached, rather than degrading every session's realtime performance |

All three are read through the same `envSchema` pattern as every other config value ([apps/backend/src/config/env.ts](../apps/backend/src/config/env.ts)) — never hard-coded, per the no-magic-numbers rule in [00-assumptions.md §2.2](00-assumptions.md#22-code-quality). **LAN mode should raise or disable the concurrent-session cap** (a home network isn't at risk of a stranger exhausting it) — the default above is a hosted-mode-appropriate number, not a universal one.

## 3. Code change

`GameSessionRegistry` now tracks `lastActivityAt` per session and exposes a `pruneInactiveSessions` sweep, wired up from `main.ts` on an interval. See [apps/backend/src/game/application/game-session-registry.ts](../apps/backend/src/game/application/game-session-registry.ts) and [apps/backend/src/config/env.ts](../apps/backend/src/config/env.ts) for the resulting `SESSION_IDLE_TIMEOUT_MS`, `MAX_PLAYERS_PER_SESSION`, `MAX_TEAMS_PER_SESSION`, and `MAX_CONCURRENT_SESSIONS` variables.
