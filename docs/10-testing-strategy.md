# Testing strategy

Resolves gap #7 from [05-architecture-gaps.md](05-architecture-gaps.md). Vitest is the chosen runner on both sides ([03-libraries-and-tooling.md §5](03-libraries-and-tooling.md#5-shared-across-the-monorepo--enforcing-code-quality)); this document states what gets covered and to what depth, not just what tool runs it.

## 1. Coverage policy by layer

| Layer | Target | Why |
|---|---|---|
| **Domain** (`apps/backend/src/game/domain/*`: `BuzzerQueue`, `QuestionStateMachine`, every `GameModeStrategy`) | Near 100%, every branch | Pure logic, no I/O — cheap to test exhaustively, and this is exactly the code the "SOLID / no magic numbers / self-documenting" requirement in [00-assumptions.md §2.2](00-assumptions.md#22-code-quality) is meant to protect. A regression here is a scoring bug in front of a room full of people |
| **Application** (`GameSessionRegistry`, `SessionGateway`) | High, including the unhappy paths from [07-realtime-flow-and-resilience.md §2](07-realtime-flow-and-resilience.md#2-unhappy-paths-the-gateway-must-handle-explicitly) | This is where session isolation and reconnection correctness live — the exact area flagged as a manual responsibility in [ADR 0001](adr/0001-backend-runtime-and-framework.md) |
| **Contracts** (`packages/contracts`) | Every schema gets at least one valid-input and one invalid-input test | A schema with an untested edge case is a silent validation hole on both sides of the API at once |
| **tRPC routers / WS event handlers** | Integration tests against a real (in-memory) Socket.IO server and NestJS testing module — not mocked at the framework boundary | Confirms the actual wire format, not just the handler function in isolation; catches the class of bug where the unit test mocks away the exact thing that breaks in production |
| **Frontend stores** (Zustand) | High — event-application logic (e.g. "a `teamScoreUpdated` event updates the right team") is pure and cheap to test | Same rationale as the backend domain layer: this is business logic, just living on the client |
| **Frontend components** | Smoke/interaction tests for stateful components (buzzer button, moderator controls); no snapshot-testing arms race | Snapshot tests tend to rot into noise that gets rubber-stamped rather than read; targeted interaction tests (React Testing Library, per [03-libraries-and-tooling.md §4](03-libraries-and-tooling.md#4-frontend)) catch real regressions |
| **Theme rendering** | Not unit-tested; covered by manual/visual review | Explicitly out of scope for automated testing, as flagged as likely in the original gap — themes are data (CSS custom properties + assets), and testing "does this look right" is a visual-review problem, not a logic problem |
| **Animation (Framer Motion, Canvas/Pixi effects)** | Not tested | Same reasoning as theme rendering — visual polish, reviewed by eye |

## 2. What "integration test" means here, concretely

A test that: boots a real NestJS `TestingModule` with the actual `GameModule`, connects a real Socket.IO client to it in-process, drives a full scenario (e.g. two players buzz in, moderator resolves, question closes) through actual WebSocket messages, and asserts on the actual broadcast payloads received by the client — not on internal method calls. This is deliberately more expensive to write than a mocked unit test, reserved for the handful of flows in [07-realtime-flow-and-resilience.md](07-realtime-flow-and-resilience.md) that are both critical and involve real message ordering.

## 3. What is explicitly not required

- End-to-end browser tests (e.g. Playwright driving the real frontend against the real backend) are **not** part of the v1 policy — valuable, but a meaningfully larger investment than this project's current stage justifies. Worth revisiting once the creator and player flows are feature-complete, as a candidate for a later ADR rather than assumed here.
- Load/performance testing against the "many concurrent sessions" scenario from [00-assumptions.md §5](00-assumptions.md#5-open-questions-for-future-iterations) is deferred until that open question is resolved — testing a scalability target that hasn't been set yet produces numbers nobody can judge as pass/fail.

## 4. Enforcement

`pnpm test` runs via Turborepo across every package ([03-libraries-and-tooling.md §1](03-libraries-and-tooling.md#1-monorepo--holds-everything-together)); Husky's pre-commit hook runs lint-staged (lint + format) but intentionally does **not** run the full test suite on every commit (too slow for a tight commit loop) — the full suite is meant to run in CI (see [11-deployment.md](11-deployment.md)) before anything merges.
