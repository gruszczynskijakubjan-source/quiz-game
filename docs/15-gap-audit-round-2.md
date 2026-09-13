# Gap audit — round 2

A fresh pass after closing every item in [05-architecture-gaps.md](05-architecture-gaps.md). Kept as a living log, same convention as round 1. See [20-gap-audit-round-3.md](20-gap-audit-round-3.md) for the follow-up pass after this round closed.

## Round 2 — resolved

1. ~~Copyright/licensing exposure for quiz media.~~ → [16-content-licensing-policy.md](16-content-licensing-policy.md)
2. ~~In-memory session lifecycle / garbage collection.~~ → [17-session-lifecycle-and-capacity.md §1](17-session-lifecycle-and-capacity.md#1-automatic-session-reaping), implemented in [game-session-registry.ts](../apps/backend/src/game/application/game-session-registry.ts)
3. ~~Frontend component architecture (C4 level 3 for `Web Client`).~~ → [18-frontend-component-architecture.md](18-frontend-component-architecture.md)
4. ~~Upload validation for user-supplied media.~~ → [19-upload-and-abuse-controls.md §1](19-upload-and-abuse-controls.md#1-upload-validation-theme-and-quiz-media)
5. ~~Anti-abuse / rate limiting on the realtime channel.~~ → [19-upload-and-abuse-controls.md §2](19-upload-and-abuse-controls.md#2-realtime-abuse-controls)
6. ~~Database migration workflow.~~ → [11-deployment.md §4](11-deployment.md#4-database-migrations)
7. ~~Session/player/team capacity limits.~~ → [17-session-lifecycle-and-capacity.md §2](17-session-lifecycle-and-capacity.md#2-capacity-limits) (closes the open question from [00-assumptions.md §5](00-assumptions.md#5-open-questions-for-future-iterations))
8. ~~Secrets management.~~ → [11-deployment.md §3](11-deployment.md#3-environment-variables) + [.env.example](../.env.example)
9. ~~Frontend source layout convention.~~ → [18-frontend-component-architecture.md §3](18-frontend-component-architecture.md#3-source-layout-convention)
