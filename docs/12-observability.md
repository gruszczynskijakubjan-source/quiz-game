# Observability

Resolves gap #10 from [05-architecture-gaps.md](05-architecture-gaps.md).

## 1. Logging

**Pino** (already chosen in [03-libraries-and-tooling.md §3](03-libraries-and-tooling.md#3-backend)) via `nestjs-pino`, structured JSON in both modes. Concretely:

- Every log line for a game-related event carries `sessionCode` and, where applicable, `playerId` as structured fields (never string-interpolated into the message) — this is what makes "show me everything that happened in session ABCD" a one-line query instead of grep archaeology, and it's the direct log-level expression of the no-magic-strings discipline from [00-assumptions.md §2.2](00-assumptions.md#22-code-quality).
- Domain-significant events get an explicit log line at the point they happen in the domain/application layer (a question closing, a moderator override, a player disconnecting) — not just generic HTTP/WS access logs. These are the events worth being able to reconstruct a session's timeline from after the fact.
- In LAN mode, Pino's pretty-printer (`pino-pretty`, dev-only dependency) renders human-readable console output; in hosted mode, plain JSON goes to stdout for the platform's log aggregator to pick up — same log calls, different transport, configured by `NODE_ENV`, not by different code paths.

## 2. Metrics

No metrics backend is chosen yet — deliberately deferred rather than guessed at, since [00-assumptions.md §5](00-assumptions.md#5-open-questions-for-future-iterations) leaves "how many concurrent sessions is a lot" as an open question, and picking a metrics stack before knowing what's worth measuring risks over-engineering. What's settled now:

- The **shape** of what will eventually be measured: concurrent active sessions, connected players per session, WebSocket message rate, and question-resolution latency (buzz → broadcast) — the last one matters most, since buzzer responsiveness is the product's core feel.
- These are counters/gauges/histograms a Prometheus-style `/metrics` endpoint could expose cheaply from the same NestJS app later, without restructuring anything — noted here so the eventual choice doesn't require re-deriving what's worth tracking.

## 3. Error tracking

For the hosted deployment specifically (per [11-deployment.md §2](11-deployment.md#2-hosted-mode)): an error-tracking service (e.g. Sentry) should capture unhandled exceptions on both backend and frontend once the app is publicly reachable, since "is it actually broken" needs to be answerable without a user reporting it first. Not required for LAN-only local development, where console output is enough. Left as a concrete but not-yet-implemented step — the natural point to add it is alongside the CI/deploy pipeline in [11-deployment.md §4](11-deployment.md#4-ci), not before there's a hosted deployment to monitor.

## 4. What "observability" explicitly excludes here

Distributed tracing, APM dashboards, and log-shipping infrastructure are out of scope — this is a single backend process (per [ADR 0002](adr/0002-realtime-transport.md), horizontal scaling is deferred) talking to one database. Tracing solves a problem — following a request across many services — that this architecture doesn't yet have.
