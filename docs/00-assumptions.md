# QuizGame — Project Assumptions

> Baseline document. Every later architectural and implementation decision refers back to this. Business-assumption changes should land here before they touch code.

## 1. Project goal

A web application for running live quizzes / party games, in the spirit of Kahoot / Jackbox, but with much stronger emphasis on manual moderator control, team modes, and rich, swappable visual themes. The project serves two purposes:

1. **A usable tool** — a real party/event game, usable locally (LAN) or over the internet.
2. **A portfolio piece** — the code should be a reference example of clean architecture worth showing to recruiters.

## 2. Non-functional assumptions (how it must be built)

### 2.1 Deployment / availability

- **LAN mode**: the app must run locally (e.g. on the host's laptop) and be reachable by other devices on the same network (players' phones connect through a browser, no install required).
- **Hosted mode**: the same application (no code changes) must be deployable publicly (global access), so it can serve as a portfolio piece and be playable remotely.
- This requirement forbids hard-coded assumptions about host/address in the code, requires configuration via environment variables, and rules out dependencies specific to a single cloud provider.

### 2.2 Code quality

- **No magic numbers / magic strings** — everything is a named constant/config with a clear meaning.
- **No unnamed / non-descriptive variables** — names carry domain meaning (e.g. `firstCorrectResponderId`, not `x`).
- **Minimal comments** — the code documents itself through names and structure; a comment is justified only where it explains *why*, never *what*.
- **SOLID and good practice** — explicit separation into domain / application / infrastructure / UI layers, dependency injection, small single-responsibility units.
- **Readability over brevity** — longer but unambiguous code is preferred over "clever" shortcuts.
- Consequence: automated tooling must enforce these rules (a `no-magic-numbers`-style linter, formatter, and a CI gate), not just a style guide nobody checks.

## 3. Business assumptions (functional)

### 3.1 User roles

- **Moderator / Host** — creates or picks a quiz, runs the session, steers the flow of questions, manually accepts/overrides scores.
- **Player** — joins a session/lobby (LAN or global), plays solo or on a team, answers from their own device (phone/laptop).
- **Quiz author** — builds quiz content in the creator: questions, rounds, custom competitions, and the visual theme. May or may not be the same person as the moderator.

### 3.2 Game session (lobby → game)

- The moderator creates a **game session** from a chosen quiz; a join code/link is generated.
- Players join a **lobby** before the game starts by entering a nickname (and, if applicable, being assigned to a team).
- The moderator configures **teams**: any number of teams, with configurable names.
- **Scoring** is configurable per session/quiz: points can go to the player only, the team only, or both (with the split visible in the player's profile — points awarded manually/outside the standard ABCD flow are distinguishable from the "regular" pool, but still count toward the team total).
- The game proceeds through rounds — a sequence of questions/competitions of different types (see 3.4), driven by the moderator.

### 3.3 Scoring rules (general)

- Correct answer → base point.
- The first player with a correct answer → speed bonus.
- Points awarded **manually by the moderator** (outside the standard ABCD flow) are tagged in the player's profile as a separate category from the "system" pool, but still count toward the team score.
- A wrong answer in "first to answer" mode does **not** transfer points to the opposing team.

### 3.4 Game modes / question types

Shared core flow for "first to answer" (buzzer-style) modes:

1. **Buzz-in phase** — the question/media is shown, players can "buzz in" from their device. The app shows the arrival order (who buzzed first).
2. **Moderator resolution phase** — the moderator sees who buzzed in first and **manually** accepts/rejects the answer (it may have been given out loud in the room), awarding points.
3. **ABCD phase (optional/follow-up)** — if nobody buzzed in, or the moderator decides (or automatically after a configurable timeout), the question moves into ABCD mode, where everyone answers simultaneously. The question closes after a configurable timer **or** manually by the moderator.
4. The moderator can always **override** any system-computed result, since players share a physical room and may answer out loud.

Concrete question/competition types built on this core:

- **Classic quiz question** — question text + buzz-in phase + ABCD phase as described above.
- **Guess the Song/Theme** — an audio clip is played (a song/soundtrack from a game or movie); a player buzzes in and answers out loud/moderator adjudicates; a follow-up ABCD phase with options is available.
- **Progressive Reveal (guess the image)** — an image (a movie/game screenshot) is gradually revealed/de-blurred over time. A player buzzing in **pauses** the reveal and starts their individual answer timer. If the moderator rejects the answer:
  - the player gets a **configurable timeout** penalty (cannot buzz in again for X seconds),
  - their whole **team** also gets a timeout, but **shorter** than the player's penalty (both durations configurable),
  - the reveal resumes after rejection.
- **Family-Feud-style round** — the moderator enters players' answers live against a prepared scoring key (a list of answers with assigned values); points are awarded according to the key match, fully supervised by the moderator.
- **Custom competition** — the quiz author describes an arbitrary task (including physical ones, run outside the app) and the moderator manually awards points at their discretion — the app only provides an interface to enter points per player/team.

### 3.5 ABCD mode configurability

- Whether ABCD mode appears automatically after a timeout, or only when the moderator manually triggers it, is configurable.
- The ABCD phase duration is configurable (timeout) or unbounded — closed manually by the moderator.

### 3.6 Themes

- A quiz/session can have an uploaded **visual theme** that changes the look of the lobby and game screens (e.g. a fantasy saga, a specific video game, a sci-fi setting).
- A theme is more than a background — it covers fonts, color palette, transition animations, sound effects, and decorative elements characteristic of the given setting.
- Themes are **uploaded externally** as a data package (assets + a config file), created (optionally with AI assistance) in the creator — **without touching the application's code**. The app must be built around a clearly defined "theme contract" (interface) that the rendering engine consumes independently of any specific theme's content.
- **Authoring a new theme in the creator must be as simple as possible** — this is a hard product requirement, not a nice-to-have. Concretely: a non-technical author should be able to produce a usable theme by filling in a form (palette, font choices from a curated list, uploading a handful of images/sounds) without writing code or touching JSON by hand; hand-editing a raw theme config file must remain possible for power users, but it is never the primary path. This constraint drives the theme contract's design: it must be simple enough to have a friendly editor UI built on top of it, not just simple enough to hand-author.
- **Default theme**: the application ships with **"Astra Signal"** (the sci-fi/HUD-styled theme — see the theme mockups) as the out-of-the-box look for a new quiz, before the author picks or uploads anything else.

### 3.7 Quiz creator

- Authoring quizzes: questions, rounds, competition types, scoring keys (e.g. for the Family-Feud round), ABCD/timeout settings.
- Theme management: assigning/uploading a theme for a quiz, using the simplified theme editor described in 3.6.
- Preview/test-run of the quiz flow before a live session.

## 4. Out of scope for this version (later / doesn't block architecture)

- Persistent user accounts / login (for now we assume ephemeral sessions with a join code; if accounts become necessary, this should land as a separate, swappable auth module).
- Payments / monetization.
- A native mobile app — for now: a responsive web page (mobile-first for the player view).

## 5. Open questions for future iterations

- Player/team count limits per session (scalability in hosted mode).
- Data persistence: should results/session history be stored permanently (database) or is a session ephemeral once it ends.
- Moderating multiple concurrent sessions on one hosted deployment (multi-tenancy) — relevant for cloud scaling.
