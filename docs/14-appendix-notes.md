# Appendix: lower-priority notes

Resolves the remaining lower-priority gaps (#11–14) from [05-architecture-gaps.md](05-architecture-gaps.md). Kept intentionally short — each is a stance and a pointer to where it would grow if it ever needs to become a full document.

## 1. Accessibility

Buzzer speed games are inherently reflex-based, which is a genuine accessibility tension — not something to paper over. Concrete, low-cost mitigation that fits the existing design rather than fighting it: since the moderator already has full override authority over every result ([00-assumptions.md §3.4 point 4](00-assumptions.md#34-game-modes--question-types)), the same `moderator.resolveBuzz`/`moderator.overrideScore` events from [08-api-surface.md §2](08-api-surface.md#2-socketio-events--client--server) let a moderator register a buzz-in or award points on behalf of a player who can't physically compete on reaction time — no new mechanism needed, just an explicit note that this is a supported, intended use of the override, not a workaround. Broader UI accessibility (color contrast across themes, screen-reader support for the moderator console) is deferred to frontend implementation time, with the constraint that a `Theme`'s `colors` ([13-theme-schema-versioning.md](13-theme-schema-versioning.md)) should eventually be validated for minimum contrast — worth a lint rule in the theme editor, not a v1 blocker.

## 2. Content moderation for user-generated quizzes/themes

Relevant only once hosted mode allows sessions from people outside a trusted friend group. Stance for v1: **sessions are private-by-default and share-by-code only** — there is no public quiz/theme directory, no discovery surface, and no mechanism for a stranger to stumble onto someone else's content. That single constraint sidesteps most moderation concerns without building anything. If a public gallery is ever added (referenced but not committed to in [13-theme-schema-versioning.md §3](13-theme-schema-versioning.md#3-what-this-deliberately-doesnt-solve-yet)), it needs its own design pass — including at minimum a report mechanism — before it ships, not retrofitted after.

## 3. Internationalization

No i18n framework is chosen, and none is needed yet: UI chrome is authored in one language at a time (English for code/docs per project convention; product-facing copy can be Polish or English depending on the deployment's audience), and quiz **content** is inherently author-language — a quiz author writing trivia in Polish is just... writing Polish text into a `prompt` field, no different technically from any other string. A real i18n need would only arise from wanting the *UI chrome itself* (buttons, labels) to switch language per viewer, which isn't a current requirement. If it becomes one, `react-i18next` is the conventional choice given the rest of the frontend stack — noted here so the decision doesn't need re-research later, not adopted now.

## 4. Glossary

| Term | Meaning |
|---|---|
| **Session** | One played instance of a quiz, from lobby to end — identified by a `joinCode`, has its own players/teams/scores. Not the same as a `Quiz` (the reusable content) |
| **Quiz** | Authored content: rounds, questions, scoring keys, theme reference. Played zero or many times, each time as a new session |
| **Round** | An ordered segment of a quiz running under one game mode (e.g. "Round 2: Guess the Song") — contains one or more questions |
| **Question** | The smallest unit within a round — one prompt, one answer key, goes through the phase lifecycle in [c4/03-components-game-engine.md](c4/03-components-game-engine.md) |
| **Competition** | Used interchangeably with "question" in the original assumptions doc for non-trivia rounds (e.g. a custom physical challenge) — both terms refer to the same `Question` entity in the data model; "competition" is the more natural word when the content isn't really a question |
| **Game mode** | Which of the [game mode catalog](04-game-modes-catalog.md)'s entries a round uses — determines which `GameModeStrategy` implementation runs and what shape its `modeConfig`/`answerKey` take |
| **Theme** | The visual/audio skin applied to a quiz — see [13-theme-schema-versioning.md](13-theme-schema-versioning.md). Unrelated to "game mode": a theme never changes rules, a game mode never changes appearance |
| **Moderator** | The session-scoped role with override authority — see [09-moderator-authorization.md](09-moderator-authorization.md) |
