# Gap audit — round 3

A fresh pass after closing every item in [15-gap-audit-round-2.md](15-gap-audit-round-2.md). Two items found here were small and clearly correct, so they're resolved inline below rather than deferred; the rest are reported, prioritized, same as prior rounds.

## Resolved immediately

1. **Error codes were still magic strings.** [00-assumptions.md §2.2](00-assumptions.md#22-code-quality) bans magic strings, but `WsException("PLAYER_ALREADY_REGISTERED")` and friends in `session.gateway.ts` were exactly that — a literal retyped at each call site with nothing enforcing consistency between what the backend throws and what the frontend expects to match against. Fixed: `packages/contracts/src/error-codes.ts` now defines a single `ERROR_CODES` registry, imported by the gateway (`ERROR_CODES.PLAYER_ALREADY_REGISTERED`) and the domain error classes (`UnknownSessionError`, `SessionCapacityExceededError`, `InvalidQuestionTransitionError` each now carry a typed `.code`). [08-api-surface.md](08-api-surface.md) should reference this registry rather than inline code names next time it's touched — noted here rather than edited now, to avoid drive-by-editing a document this pass didn't otherwise need to change.
2. **Quiz versioning/immutability was flagged twice but never actually decided.** → [21-quiz-versioning.md](21-quiz-versioning.md): a published quiz is immutable; editing one forks a new quiz row; the creator's preview/test-run feature ([00-assumptions.md §3.7](00-assumptions.md#37-quiz-creator)) reuses ordinary session machinery with an `isPreview` flag rather than needing its own subsystem.

## Resolved immediately (continued)

3. ~~`isPreview`/`moderatorPlayerIds`/`forkedFromQuizId`/`isPublished` weren't reflected in the ER diagram.~~ Batched and applied directly to [06-data-model.md](06-data-model.md) — both this item and the `moderatorPlayerIds` follow-up flagged back in [09-moderator-authorization.md §5](09-moderator-authorization.md#5-follow-up-needed-in-other-docs) are now in the diagram.

## Still open — medium priority

4. **No health check endpoint.** Every hosting platform named in [11-deployment.md §2](11-deployment.md#2-hosted-mode) (Railway/Render/Fly.io) expects a liveness/readiness endpoint to know when to route traffic to a new deploy versus restart a hung one. Cheap to add (`GET /health` returning 200 once Postgres connectivity is confirmed), not yet present in the `apps/backend` scaffold.
5. **No stated minimum browser/device support baseline.** The player experience is explicitly phone-browser-first ([00-assumptions.md §1](00-assumptions.md#1-project-goal)), and the frontend stack leans on Framer Motion and optionally Canvas/WebGL for effects ([18-frontend-component-architecture.md](18-frontend-component-architecture.md), [03-libraries-and-tooling.md §4](03-libraries-and-tooling.md#4-frontend)) — but nothing says what happens on an older/low-end phone that struggles with those effects, or what the actual minimum supported browser version is. Matters concretely for the "fireworks" requirement: an effect that's tasteful on a new iPhone but chugs on a three-year-old Android is a real risk for a party game where players use whatever phone they have on them.

## Still open — lower priority

6. **No asset caching/CDN policy for theme and media files.** `mediaStorage` ([c4/01-context.md](c4/01-context.md)) is named as a container but nothing says whether theme assets get cache headers, versioned URLs, or CDN fronting in hosted mode — affects load time for graphics-heavy themes but isn't a correctness issue.
7. **No stated policy on what "portfolio-ready" documentation itself needs** beyond what already exists (a top-level architecture overview diagram linking all the C4 levels together in one picture, for someone skimming the repo for 30 seconds, doesn't exist yet — everything is correct but requires reading multiple files to get the big picture). Not a technical gap, a presentation one — worth a single `docs/c4/00-overview.md` or a diagram in the root README once implementation is further along, not before.

## Suggested next step

Nothing found this round blocks starting implementation — items 3–4 are quick, items 5–7 are legitimately fine to defer until there's a working frontend/hosted deploy to test them against. This is a reasonable point to stop the gap-audit loop and either apply the small batched follow-ups (3–4) or move to writing actual application code against the now-extensive design, whichever you'd rather do next.
