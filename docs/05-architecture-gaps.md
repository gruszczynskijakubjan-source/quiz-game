# Architecture & documentation gaps

Honest audit of what's still missing, as of the current state of `docs/`. Ordered by priority — top items block starting implementation cleanly, bottom items can wait.

## High priority — should exist before writing much application code

1. **Data model / ER diagram.** We reference "the database" everywhere but have never drawn what's actually in it — `Quiz`, `Question`, `Round`, `Theme`, `Session`, `Player`, `Team`, `ScoreEntry`, and how they relate (especially: is a `ScoreEntry` append-only, per the incremental-scoring rule in [04-game-modes-catalog.md §4](04-game-modes-catalog.md#4-mode-plugin-architecture)?). Needed before the first Prisma schema is written, or the schema itself becomes the only source of truth and drifts from the docs silently.
2. **Sequence diagram for the buzz → resolution → ABCD flow.** The C4 component diagram shows *what* talks to *what*, but not *in what order* or *what a dropped WebSocket message does to game state*. This is the single most complex interaction in the system and deserves its own diagram (Mermaid `sequenceDiagram`) with the unhappy paths included (double buzz, buzz after the question already closed, moderator override arriving mid-ABCD-timeout).
3. **Reconnection / resilience strategy.** This is a LAN party game running on phone browsers over Wi-Fi — a dropped connection mid-question is not an edge case, it's routine (someone walks to the kitchen). What happens to a player's buzz-in rank, their team membership, and their in-flight ABCD answer if their socket drops and reconnects 10 seconds later? Nothing in the current docs answers this, and it directly affects the `GameSession`/`GameSessionRegistry` design already scaffolded in `apps/backend`.
4. **API surface specification.** We've named the transport (tRPC + Socket.IO) but never enumerated the actual procedures/events — `session.create`, `session.join`, `quiz.publish`, `buzz`, `answerAbcd`, `moderator.override`, etc. Without this, "the API" is only implied by whichever gateway handler gets written first. Worth a `docs/06-api-surface.md` once the data model (item 1) is settled, since procedure shapes depend on it.
5. **Moderator authorization model.** Right now anyone who knows the session code can presumably act as a player — but nothing defines how a *moderator* is distinguished from a player, whether a moderator role can be reassigned mid-game (the original host's phone dies), or whether a second moderator can co-host. This is a real gap given how central "moderator overrides everything" is to the whole design.

## Medium priority — needed before the project is portfolio-ready

6. **Architecture Decision Records (ADRs).** Several real decisions have been made in conversation (NestJS over bare Express, Socket.IO over Phoenix, tRPC over plain REST, Zustand over Redux) but the *reasoning* only lives in chat history and in `01-technology-stack.md`/`03-libraries-and-tooling.md`, which read as proposals rather than decisions with dates and context. A lightweight `docs/adr/NNNN-title.md` series (one paragraph: context, decision, consequences) is the standard way to make this durable and is exactly the kind of thing a technical recruiter looks for.
7. **Testing strategy.** No doc says what gets unit-tested (the domain layer — `BuzzerQueue`, `QuestionStateMachine`, each `GameModeStrategy` — should be near 100%, since it's pure logic) versus integration-tested (a full buzz-in-to-broadcast round trip through a real Socket.IO connection) versus not tested at all (visual theme rendering, probably). Vitest is chosen as the tool in §5 of the libraries doc, but there's no stated policy yet.
8. **Deployment / infrastructure diagram** for the *hosted* mode specifically — which C4 containers run where, whether Postgres is managed or self-hosted, how the LAN-mode "everything on one laptop" story maps onto docker-compose for local dev, and what environment variables `apps/backend/src/config/env.ts` actually needs beyond the three currently stubbed.
9. **Theme content contract versioning.** `packages/contracts/src/theme.ts` defines `Theme` today, but nothing says what happens when that schema needs a new field next year — do old uploaded theme packages (including community-authored ones, per the "themes are uploaded externally" requirement) break? A minimal versioning/migration policy belongs next to the schema itself.
10. **Observability plan.** Pino is chosen for structured logging, but there's no stated approach to metrics (how many concurrent sessions is "a lot"?) or error tracking — relevant both for the hosted portfolio deployment (you'll want to know if it's actually broken) and as a thing worth showing off in the finished project.

## Lower priority — worth having, doesn't block anything

11. **Accessibility notes.** Buzzer speed games are inherently reflex-based; nothing in the docs considers players with motor/visual/hearing impairments, even at the level of "the moderator can manually register a buzz on someone's behalf."
12. **Content moderation for user-generated quizzes/themes.** Once quizzes and themes are author-uploaded, hosting mode implies *someone else's* content running on your infrastructure — worth at least a one-paragraph stance (private/invite-only sessions only? a report mechanism? out of scope for v1?).
13. **Internationalization.** All current docs and UI copy are English/Polish-mixed by convenience; no stance yet on whether quiz content or UI chrome needs to support multiple languages.
14. **A glossary.** Terms like "session", "round", "question" vs "competition", "mode" vs "theme" are used fairly consistently across docs, but a one-page glossary would remove any remaining ambiguity — cheap to write, and the kind of thing that keeps a growing doc set from drifting semantically.

## What's explicitly *not* a gap

For completeness — these were raised earlier in the project and are already resolved, not missing:

- Stack choice (Node.js/TypeScript, both sides) — [03-libraries-and-tooling.md](03-libraries-and-tooling.md).
- Backend/frontend separation and its rationale versus Elixir — [02-backend-frontend-split-elixir-vs-typescript.md](02-backend-frontend-split-elixir-vs-typescript.md).
- The core domain model for a question's lifecycle and scoring — [c4/03-components-game-engine.md](c4/03-components-game-engine.md).
- How new game modes get added and how mode-switching avoids losing session state — [04-game-modes-catalog.md §4](04-game-modes-catalog.md#4-mode-plugin-architecture).
- The theme contract and why theme authoring stays simple — [00-assumptions.md §3.6](00-assumptions.md#36-themes) and [03-libraries-and-tooling.md §6](03-libraries-and-tooling.md#6-the-theme-authoring-requirement-concretely).

## Suggested next step

Items 1–3 (data model, sequence diagram, reconnection strategy) are tightly coupled — the reconnection story can't really be designed without knowing what a `Player`/`GameSession` record looks like, and the sequence diagram is where reconnection edge cases get made concrete. Recommend tackling those three together as the next documentation pass, before writing more application code beyond the current scaffold.
