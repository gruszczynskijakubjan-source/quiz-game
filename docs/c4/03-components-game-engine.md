# C4 — Level 3: Components — Game Session Engine

Breaks the `Game Session Engine` container (see [02-containers.md](02-containers.md)) into components. This is the heart of the system — home to the rules from [00-assumptions.md §3](../00-assumptions.md#3-business-assumptions-functional).

```mermaid
C4Component
    title QuizGame — Game Session Engine — Components

    Container_Boundary(gameEngine, "Game Session Engine") {
        Component(sessionLifecycle, "Session Lifecycle Manager", "Domain Service", "Creates a session from a quiz, manages players joining the lobby, team assignment, session start/end")

        Component(roundOrchestrator, "Round Orchestrator", "Domain Service", "Drives the transition between questions/competitions within a session, following the order defined in the quiz")

        Component(questionStateMachine, "Question State Machine", "Domain Model", "State machine for a single question: Presenting → Buzz-in phase → Moderator resolution → [optional] ABCD phase → Closed. Shared across all question types (the core flow from §3.4)")

        Component(gameModeStrategy, "Game Mode Strategy", "Strategy Pattern", "Per-game-type behavior: Classic quiz, Guess the Song, Progressive Reveal, Family-Feud-style, Custom competition — each implements a common game-mode interface")

        Component(buzzerQueue, "Buzzer Queue", "Domain Model", "Records the order in which players buzz in with a timestamp, determines who buzzed in first")

        Component(scoringPolicy, "Scoring Policy", "Domain Service", "Awards points per the rules: base point, first-to-answer bonus, manual moderator points (tagged separately), no points to the opposing team on a wrong 'first to answer' attempt")

        Component(penaltyPolicy, "Penalty Policy", "Domain Service", "Applies configurable time penalties to a player and their team when an answer is rejected in Progressive Reveal mode")

        Component(timeoutScheduler, "Timeout Scheduler", "Domain Service", "Manages configurable time limits: the ABCD phase, player/team penalties, automatic mode transitions")

        Component(moderatorOverride, "Moderator Override Handler", "Domain Service", "Handles the moderator manually overriding any system-computed result, at any stage of a question")

        Component(teamScoreAggregator, "Team Score Aggregator", "Domain Service", "Aggregates player points into the team score, preserving the split between the 'system' and 'manual' pools")

        Component(gameEventPublisher, "Game Event Publisher", "Port (Outbound)", "Abstraction for publishing game-state events to the realtime channel — independent of the concrete transport technology")
    }

    Container(realtimeChannel, "Realtime channel")
    ContainerDb(database, "Database")

    Rel(sessionLifecycle, roundOrchestrator, "Kicks off the first round once the session starts")
    Rel(roundOrchestrator, questionStateMachine, "Creates and advances through successive questions")
    Rel(questionStateMachine, gameModeStrategy, "Delegates game-type-specific behavior")
    Rel(questionStateMachine, buzzerQueue, "Records buzz-ins during the buzzer phase")
    Rel(questionStateMachine, timeoutScheduler, "Schedules/cancels phase time limits")
    Rel(moderatorOverride, questionStateMachine, "Forces a state/result change")
    Rel(questionStateMachine, scoringPolicy, "Passes the resolution through for scoring")
    Rel(gameModeStrategy, penaltyPolicy, "Progressive Reveal: reports a rejected answer for penalty calculation")
    Rel(scoringPolicy, teamScoreAggregator, "Updates the team score")
    Rel(penaltyPolicy, timeoutScheduler, "Registers a player/team time penalty")
    Rel(sessionLifecycle, teamScoreAggregator, "Initializes teams and scoring configuration")

    Rel(questionStateMachine, gameEventPublisher, "Emits question-state changes")
    Rel(teamScoreAggregator, gameEventPublisher, "Emits score updates")
    Rel(gameEventPublisher, realtimeChannel, "Publishes the event", "Socket.IO adapter (port implementation)")

    Rel(sessionLifecycle, database, "Reads the quiz / writes the session")
    Rel(teamScoreAggregator, database, "Writes scoring history")
```

## Key design patterns

| Pattern | Where | Why |
|---|---|---|
| **State Machine** | `Question State Machine` | Explicit, testable transitions between question phases (buzz-in → resolution → ABCD → closed); eliminates scattered boolean flags and magic status strings |
| **Strategy** | `Game Mode Strategy` | Each game type (Quiz, Guess the Song, Progressive Reveal, Family-Feud, Custom) implements the same game-mode interface — adding a new mode never modifies existing code (Open/Closed Principle) |
| **Policy / Domain Service** | `Scoring Policy`, `Penalty Policy` | Scoring and penalty business rules are pulled out of the state machine — single responsibility, easy to unit-test independent of control flow |
| **Ports & Adapters (Hexagonal)** | `Game Event Publisher` | The domain has no knowledge of the transport technology (Socket.IO) — the dependency is inverted (Dependency Inversion Principle), making the domain easy to test and the infrastructure easy to swap without touching game rules |
| **Aggregator** | `Team Score Aggregator` | One place responsible for the consistency of the team total and the system/manual point split |

## Mapping to requirements

- The buzzer → ABCD core flow from §3.4 → `Question State Machine` + `buzzerQueue` + `timeoutScheduler`.
- Base point + first-to-answer bonus, no points to the opponent, from §3.3 → `Scoring Policy`.
- Progressive Reveal (player/team time penalties) from §3.4 → `gameModeStrategy` (the Progressive Reveal variant) + `penaltyPolicy`.
- Moderator manual override from §3.4 point 4 → `Moderator Override Handler`.
- The "system" vs "manual" point split from §3.3 → `Team Score Aggregator`.
