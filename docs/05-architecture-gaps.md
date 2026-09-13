# Architecture & documentation gaps

Originally an audit of what was missing; kept as a living log rather than deleted once items are resolved, so the reasoning trail (what was flagged, when, and where it got resolved) stays visible. See [15-gap-audit-round-2.md](15-gap-audit-round-2.md) for the follow-up pass after round 1 closed.

## Round 1 — resolved

1. ~~Data model / ER diagram.~~ → [06-data-model.md](06-data-model.md)
2. ~~Sequence diagram for the buzz → resolution → ABCD flow.~~ → [07-realtime-flow-and-resilience.md §1–2](07-realtime-flow-and-resilience.md#1-happy-path-buzz-in--moderator-resolution--abcd)
3. ~~Reconnection / resilience strategy.~~ → [07-realtime-flow-and-resilience.md §3](07-realtime-flow-and-resilience.md#3-reconnection-strategy)
4. ~~API surface specification.~~ → [08-api-surface.md](08-api-surface.md)
5. ~~Moderator authorization model.~~ → [09-moderator-authorization.md](09-moderator-authorization.md)
6. ~~Architecture Decision Records.~~ → [adr/](adr/README.md) (0001–0004)
7. ~~Testing strategy.~~ → [10-testing-strategy.md](10-testing-strategy.md)
8. ~~Deployment / infrastructure diagram.~~ → [11-deployment.md](11-deployment.md)
9. ~~Theme content contract versioning.~~ → [13-theme-schema-versioning.md](13-theme-schema-versioning.md)
10. ~~Observability plan.~~ → [12-observability.md](12-observability.md)
11. ~~Accessibility notes.~~ → [14-appendix-notes.md §1](14-appendix-notes.md#1-accessibility)
12. ~~Content moderation for user-generated quizzes/themes.~~ → [14-appendix-notes.md §2](14-appendix-notes.md#2-content-moderation-for-user-generated-quizzesthemes)
13. ~~Internationalization.~~ → [14-appendix-notes.md §3](14-appendix-notes.md#3-internationalization)
14. ~~A glossary.~~ → [14-appendix-notes.md §4](14-appendix-notes.md#4-glossary)

## What was explicitly *not* a gap (unchanged from round 1)

- Stack choice — [03-libraries-and-tooling.md](03-libraries-and-tooling.md), now also [ADR 0001](adr/0001-backend-runtime-and-framework.md).
- Backend/frontend separation rationale — [02-backend-frontend-split-elixir-vs-typescript.md](02-backend-frontend-split-elixir-vs-typescript.md).
- Core domain model for a question's lifecycle and scoring — [c4/03-components-game-engine.md](c4/03-components-game-engine.md).
- Adding/switching game modes without losing session state — [04-game-modes-catalog.md §4](04-game-modes-catalog.md#4-mode-plugin-architecture).
- The theme contract and why theme authoring stays simple — [00-assumptions.md §3.6](00-assumptions.md#36-themes), [03-libraries-and-tooling.md §6](03-libraries-and-tooling.md#6-the-theme-authoring-requirement-concretely).
