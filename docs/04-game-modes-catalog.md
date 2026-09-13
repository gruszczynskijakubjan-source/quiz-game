# Game mode catalog

Scope per [00-assumptions.md](00-assumptions.md): this is primarily a **local, in-person party game** — friends and family in the same room (or the same LAN), with a moderator running the show. Every mode below assumes people can see and hear each other; several deliberately lean on that (physical challenges, ranking each other, reading a room's reaction) rather than trying to be a fully screen-mediated experience.

None of these need a new architectural mechanism. Every mode is a configuration of the same five primitives from [docs/c4/03-components-game-engine.md](c4/03-components-game-engine.md) — see [§2](#2-why-30-modes-dont-mean-30-code-paths) for how that keeps "add a new mode" cheap.

## 1. The five primitives

| Primitive | What it is | Already documented |
|---|---|---|
| **Buzz-in** | Players race to respond first; moderator adjudicates | Core flow, §3.4 |
| **ABCD / multiple choice** | Everyone answers simultaneously, system-scored | Core flow, §3.4 |
| **Progressive reveal** | Media gradually reveals; buzzing in pauses it | Progressive Reveal mode, §3.4 |
| **Moderator-scored** | No system logic decides correctness; the moderator awards points by judgment | Custom competition, §3.4 |
| **Ranking / voting** | Players or teams rank options or each other; points come from a scoring key | Family-Feud-style round, §3.4 |

## 2. Why 30 modes don't mean 30 code paths

Each mode below names which primitive(s) it reuses. A new mode is a new `GameModeStrategy` implementation (see [§3](#3-mode-plugin-architecture)) that configures an existing primitive with different content rules and a different scoring key — it does not touch `Question State Machine`, `Buzzer Queue`, `Scoring Policy`, or any other shared component. That is the concrete payoff of the Strategy pattern chosen in the C4 component diagram: **adding mode #31 is adding one file, never editing an existing one.**

## 3. The catalog

### Buzz-in based

1. **Classic trivia** — read a question, first to buzz answers, moderator judges. The baseline mode already specified.
2. **Guess the song** — audio clip plays; buzzing in stops it; name the track/artist/soundtrack.
3. **Guess the movie/show quote** — a line is read or played; name the source.
4. **Sound effects round** — a game/movie sound effect (not music) plays; name its source.
5. **Lyrics completion** — a lyric line is shown minus the last word/phrase; first to complete it correctly.
6. **Speed math relay** — a simple calculation is shown; first correct shouted/buzzed answer wins the point, next question appears immediately (fast-paced filler round between bigger rounds).
7. **Odd one out** — four items shown, one doesn't belong; buzz in to name it and why.
8. **Word association chain** — moderator reads a word; buzz in with a valid associated word before time runs out; wrong/duplicate answers pass to the next buzzer.

### Progressive reveal based

9. **Guess the screenshot** — the specified default: a game/movie screenshot slowly sharpens; buzz in to pause and answer.
10. **Guess the album/game cover** — same mechanic, applied to cover art with a smaller reveal area (zoomed in first).
11. **Guess the silhouette** — a character/object silhouette fills in with detail over time.
12. **Guess the face (celebrity/character)** — a portrait de-pixelates progressively.
13. **Map reveal** — a country/region outline fills in with terrain/labels; guess the location.
14. **Zoom-out reveal** — an extreme close-up photo slowly zooms out; guess the object/scene.

### ABCD / multiple-choice based

15. **Higher or lower** — a stat is shown (release year, price, box-office, population); pick whether the next item is higher or lower.
16. **True or false rapid-fire** — a rapid sequence of statements; simplest possible ABCD (2 options), good as a warm-up round.
17. **This or that (preferences)** — no correct answer; scoring is by matching the majority/moderator's pre-set "popular pick" — a lighter, opinion-based ABCD variant.
18. **Two truths and a lie** — a player-submitted set of three statements about themselves; the room picks the lie via ABCD; the subject confirms.

### Moderator-scored / manual

19. **Custom physical challenge** — any real-world task the moderator sets up and judges (already specified as the general custom-competition mode; listed here as its own catalog entry because it's used constantly at parties: balance a spoon, longest plank, etc.).
20. **Pictionary-style drawing** — one player draws (on a shared tablet/whiteboard visible to the room or the projector screen), team guesses; moderator starts/stops the clock and awards points.
21. **Charades** — same structure as Pictionary but acted out instead of drawn; timer + moderator judgment.
22. **Reverse charades** — the whole team acts out a single word/phrase for one guesser; moderator times and scores.
23. **Taboo-style** — a player describes a word to their team without using a list of forbidden words; opposing team watches for slip-ups and can challenge; moderator adjudicates challenges.
24. **Story building relay** — each player adds one sentence to a collaborative story on a theme; moderator (or the room, by applause/vote) scores creativity/humor at the end.
25. **Mystery box / 20 questions** — one player knows a secret item/person; others ask yes/no questions (tallied by the moderator) trying to guess within a question budget.
26. **Debate/persuasion round** — two players argue opposite, often absurd, sides of a prompt for a fixed time; moderator (or room vote, see mode 30) scores persuasiveness.

### Ranking / voting based

27. **Family-Feud-style survey round** — the specified mode: moderator enters answers against a pre-built scoring key.
28. **Blind team ranking** — a team must silently agree on a ranking of N items (e.g. rank teammates by a fun category) within a time limit; points scored against a moderator-set "correct" order or by how close teammates' rankings match each other.
29. **Human bingo / scavenger checklist** — players tick off a shared checklist of facts/actions ("find someone who…"); first to complete a row calls it, moderator verifies and scores.
30. **Most-likely-to room vote** — a prompt is read ("most likely to…"); everyone simultaneously points/votes for one player; the moderator tallies and awards a small point to whoever gets the most votes (a lightweight, high-energy filler mode, structurally identical to the ranking/voting primitive with a trivial scoring key: "most votes wins").

## 4. Mode plugin architecture

To satisfy "docelowo proste dodawanie nowych trybów" (adding new modes must stay simple going forward) and "zmienianie ich w trakcie gry bez straty punktacji i graczy" (switching modes mid-session without losing scores/players), the architecture draws a hard line between **session-level state** (survives for the whole game, across every mode) and **round-level state** (owned by whichever mode is currently active, discarded/replaced on every mode switch).

```mermaid
C4Component
    title Mode plugin architecture

    Component(sessionLifecycle, "Session Lifecycle Manager", "owns: players, teams", "Survives every mode switch — created once per session, mutated only by join/leave/team-reassignment actions")
    Component(teamScoreAggregator, "Team Score Aggregator", "owns: cumulative scores", "Survives every mode switch — a mode's Scoring Policy only ever calls Add/SubtractPoints against it, never resets it")
    Component(roundOrchestrator, "Round Orchestrator", "owns: which mode is active", "Reads the next round's mode id from the quiz definition (or a moderator's live override) and asks the registry for that mode's strategy")
    Component(gameModeRegistry, "Game Mode Registry", "Map<GameModeId, GameModeDefinition>", "Every mode registers itself here exactly once, at application startup — this is the plugin seam")
    Component(gameModeStrategy, "Game Mode Strategy (active instance)", "owns: this round's in-progress state only", "Created fresh per round from the registry; discarded when the round ends or the moderator switches mode early")

    Rel(roundOrchestrator, gameModeRegistry, "Looks up the strategy for the requested mode id")
    Rel(roundOrchestrator, gameModeStrategy, "Creates a fresh instance for the new round")
    Rel(gameModeStrategy, teamScoreAggregator, "Reports scoring events only — never reads/writes player or team identity")
    Rel(sessionLifecycle, roundOrchestrator, "Supplies the current player/team roster, unchanged by mode switches")
```

Concretely, this means:

- **`GameModeDefinition`** is a small, closed interface (id, display name, the primitive(s) it uses, its content schema, its scoring key shape) — registering a new one is additive by construction (Open/Closed Principle), matching the Strategy pattern already chosen for `Game Mode Strategy` in [docs/c4/03-components-game-engine.md](c4/03-components-game-engine.md).
- **A mode switch is just the `Round Orchestrator` instantiating a different strategy for the next round.** It never touches `Session Lifecycle Manager` or `Team Score Aggregator` — those two components are the only things allowed to hold state that must outlive a round, which is exactly what makes switching lossless by construction rather than by careful bookkeeping.
- **Mid-round mode switching** (the moderator abandons a round early, e.g. a physical challenge is going badly) is a distinct, slightly harder case: the in-progress `Question State Machine`/strategy instance is discarded, any partially-awarded points already committed to `Team Score Aggregator` are kept (points are only ever added there, never retroactively as a batch tied to round completion), and the orchestrator starts the next round's strategy fresh. This requires the rule "scores are written incrementally, per resolved question/challenge — never as one lump sum at round end" to hold for every mode, including new ones; it belongs in the `GameModeDefinition` contract as a documented constraint, not left to convention.
- New modes are added to the catalog and to the registry **without a database migration** for the mode itself — a mode's *content* (its questions/prompts/scoring key) is author-supplied quiz data, not schema.
