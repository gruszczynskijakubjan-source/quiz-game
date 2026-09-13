# Gap audit — round 3

A fresh pass after closing every item in [15-gap-audit-round-2.md](15-gap-audit-round-2.md). Two items found here were small and clearly correct, so they're resolved inline below rather than deferred; the rest are reported, prioritized, same as prior rounds.

## Resolved immediately

1. **Error codes were still magic strings.** [00-assumptions.md §2.2](00-assumptions.md#22-code-quality) bans magic strings, but `WsException("PLAYER_ALREADY_REGISTERED")` and friends in `session.gateway.ts` were exactly that — a literal retyped at each call site with nothing enforcing consistency between what the backend throws and what the frontend expects to match against. Fixed: `packages/contracts/src/error-codes.ts` now defines a single `ERROR_CODES` registry, imported by the gateway (`ERROR_CODES.PLAYER_ALREADY_REGISTERED`) and the domain error classes (`UnknownSessionError`, `SessionCapacityExceededError`, `InvalidQuestionTransitionError` each now carry a typed `.code`). [08-api-surface.md](08-api-surface.md) should reference this registry rather than inline code names next time it's touched — noted here rather than edited now, to avoid drive-by-editing a document this pass didn't otherwise need to change.
2. **Quiz versioning/immutability was flagged twice but never actually decided.** → [21-quiz-versioning.md](21-quiz-versioning.md): a published quiz is immutable; editing one forks a new quiz row; the creator's preview/test-run feature ([00-assumptions.md §3.7](00-assumptions.md#37-quiz-creator)) reuses ordinary session machinery with an `isPreview` flag rather than needing its own subsystem.

## Resolved immediately (continued)

3. ~~`isPreview`/`moderatorPlayerIds`/`forkedFromQuizId`/`isPublished` weren't reflected in the ER diagram.~~ Batched and applied directly to [06-data-model.md](06-data-model.md) — both this item and the `moderatorPlayerIds` follow-up flagged back in [09-moderator-authorization.md §5](09-moderator-authorization.md#5-follow-up-needed-in-other-docs) are now in the diagram.

## Resolved immediately (continued, second pass)

4. ~~No health check endpoint.~~ → `GET /health` (`apps/backend/src/health/health.controller.ts`), wired into `AppModule`; documented in [11-deployment.md §2](11-deployment.md#2-hosted-mode). Currently a liveness check only — extending it to also verify database connectivity is noted there as the natural follow-up once Prisma is wired in.
5. ~~No stated minimum browser/device support baseline.~~ → [22-frontend-performance-baseline.md §1](22-frontend-performance-baseline.md#1-minimum-devicebrowser-support)

## Still open — lower priority

6. ~~No asset caching/CDN policy for theme and media files.~~ → [22-frontend-performance-baseline.md §2](22-frontend-performance-baseline.md#2-theme-and-media-asset-caching)
7. **No stated policy on what "portfolio-ready" documentation itself needs** beyond what already exists (a top-level architecture overview diagram linking all the C4 levels together in one picture, for someone skimming the repo for 30 seconds, doesn't exist yet — everything is correct but requires reading multiple files to get the big picture). Not a technical gap, a presentation one — worth a single `docs/c4/00-overview.md` or a diagram in the root README once implementation is further along, not before. Left open deliberately: doing it now, before any implementation exists to summarize, would mean redoing it later anyway.

## Suggested next step

Every technical gap from this round is now closed. Item 7 is the only thing left open, and it's cosmetic rather than architectural — reasonable to pick up once there's real implementation progress to put in the overview, not before. This is a good point to move from documentation to writing actual application code against the now-extensive design.
