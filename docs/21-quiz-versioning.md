# Quiz versioning

Closes an item flagged but left open in both [06-data-model.md §2](06-data-model.md#2-design-rules-that-follow-from-the-rest-of-the-docs) and [08-api-surface.md](08-api-surface.md#1-trpc-routers) `quiz.publish`: editing a quiz that live or historical sessions already reference must never retroactively change those sessions. Found while re-auditing for round 3 ([20-gap-audit-round-3.md](20-gap-audit-round-3.md)) — a small, cheap decision worth closing rather than leaving as a second open pointer.

## Rule

- **A `Quiz` becomes immutable the moment it is published** (`quiz.publish`, [08-api-surface.md §1](08-api-surface.md#1-trpc-routers)) — its `Round`/`Question` rows are never updated or deleted after that point, matching the append-only spirit already applied to `SCORE_ENTRY` in [06-data-model.md §2](06-data-model.md#2-design-rules-that-follow-from-the-rest-of-the-docs).
- **"Editing" a published quiz is really authoring a new `Quiz` row** that copies the original's rounds/questions as a starting point (`quiz.fork`, a small addition to [08-api-surface.md §1](08-api-surface.md#1-trpc-routers)) and is unpublished until the author explicitly publishes it. The original and the fork are unrelated rows from the database's point of view, save for an optional `forkedFromQuizId` pointer kept purely for the creator UI's "based on" display — nothing in `Game Session Engine` ever needs to know a fork relationship exists.
- **An unpublished `Quiz` (a draft, never yet used in any session) may be freely edited in place** — the immutability rule only starts once a session could plausibly reference it. This keeps ordinary authoring in the creator simple (no forking overhead while still drafting) and only pays the forking cost once it actually matters.
- **A `GameSession.quizId` always points at one specific, immutable `Quiz` row for its entire lifetime** — per [06-data-model.md](06-data-model.md), a session is already a separate row from the quiz it was created from; this rule is what guarantees that reference never silently changes meaning underneath a running or historical game.

## Consequence for the creator's "preview/test-run" feature

[00-assumptions.md §3.7](00-assumptions.md#37-quiz-creator) calls for previewing/test-running a quiz before a live session — under this rule, that's simply `session.create` against the (possibly still-unpublished, in-place-editable) draft `Quiz`, same as any real session, with the resulting session flagged `isPreview: true` so it's excluded from the moderator's "resume an active session" list and from played-session history. No separate preview subsystem is needed — it reuses the exact same session machinery, which is the point of drawing the immutability line where this document draws it.
