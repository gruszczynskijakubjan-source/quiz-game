# Data model

Resolves gap #1 from [05-architecture-gaps.md](05-architecture-gaps.md). This is the persistent (database) model — it is deliberately smaller than the in-memory runtime model in `apps/backend/src/game` (`GameSession`, `BuzzerQueue`, `QuestionStateMachine`), which exists only while a session is live and is never itself persisted row-by-row.

## 1. Entity-relationship diagram

```mermaid
erDiagram
    QUIZ ||--o{ ROUND : contains
    ROUND ||--o{ QUESTION : contains
    QUIZ ||--o| THEME : "uses (or falls back to astra-signal)"
    QUIZ ||--o{ GAME_SESSION : "is played as"
    GAME_SESSION ||--o{ TEAM : has
    GAME_SESSION ||--o{ PLAYER : has
    TEAM ||--o{ PLAYER : "players may join"
    GAME_SESSION ||--o{ SCORE_ENTRY : accumulates
    PLAYER ||--o{ SCORE_ENTRY : earns
    QUESTION ||--o{ SCORE_ENTRY : "scored via"
    ROUND }o--|| GAME_MODE : "runs as"

    QUIZ {
        uuid id PK
        string title
        uuid authorId FK
        uuid themeId FK "nullable, defaults to astra-signal"
        uuid forkedFromQuizId FK "nullable, display-only, see docs/21-quiz-versioning.md"
        boolean isPublished "immutable once true, see docs/21-quiz-versioning.md"
        timestamp createdAt
        timestamp updatedAt
    }
    THEME {
        uuid id PK
        string slug "e.g. astra-signal"
        string displayName
        jsonb colorTokens
        jsonb fontTokens
        jsonb soundTokens
        string backgroundImageUrl "nullable"
        int schemaVersion "see docs/13-theme-versioning.md"
    }
    ROUND {
        uuid id PK
        uuid quizId FK
        string gameModeId "registry key, see docs/04-game-modes-catalog.md"
        int orderIndex
        jsonb modeConfig "per-mode settings: timeouts, penalty durations, scoring key"
    }
    QUESTION {
        uuid id PK
        uuid roundId FK
        int orderIndex
        string prompt
        jsonb mediaRefs "audio/image URLs, nullable"
        jsonb answerKey "shape depends on the round's gameModeId"
    }
    GAME_SESSION {
        uuid id PK
        uuid quizId FK
        string joinCode "short human-typeable code, unique while active"
        string status "lobby | active | ended"
        uuid_array moderatorPlayerIds FK "one or more, see docs/09-moderator-authorization.md"
        boolean isPreview "true for creator test-runs, see docs/21-quiz-versioning.md"
        timestamp startedAt "nullable"
        timestamp endedAt "nullable"
    }
    TEAM {
        uuid id PK
        uuid gameSessionId FK
        string name
    }
    PLAYER {
        uuid id PK
        uuid gameSessionId FK
        uuid teamId FK "nullable, solo play allowed"
        string displayName
        string role "player | moderator"
        string connectionState "connected | disconnected"
        timestamp lastSeenAt
    }
    SCORE_ENTRY {
        uuid id PK
        uuid gameSessionId FK
        uuid playerId FK
        uuid questionId FK "nullable for pure custom/manual competitions without a question row"
        int points "signed; can be negative for penalties expressed as points, though timeouts are not"
        string source "system | manual"
        timestamp awardedAt
    }
```

## 2. Design rules that follow from the rest of the docs

- **`SCORE_ENTRY` is append-only, never updated or batch-written at round end.** This is the concrete database-level expression of the rule from [04-game-modes-catalog.md §4](04-game-modes-catalog.md#4-mode-plugin-architecture): scores are written incrementally per resolved question/challenge, which is exactly what makes switching game modes mid-round lossless. A player's or team's current score is always `SUM(points) WHERE playerId = ... `, computed, never stored as a mutable running total — this also gives the full scoring history "for free" for the post-game recap screen.
- **`SCORE_ENTRY.source` carries the system/manual split** required by [00-assumptions.md §3.3](00-assumptions.md#33-scoring-rules-general) — a team total is `SUM(points)` regardless of source, but the UI can filter by `source = 'manual'` to show the separate manual-points tally.
- **`TEAM` is optional per player** (`PLAYER.teamId` is nullable) so solo play (no teams configured for a session) doesn't need a synthetic one-player-per-team hack.
- **`ROUND.modeConfig` and `QUESTION.answerKey` are `jsonb`, not fixed columns**, because their shape depends on `gameModeId` — a Family-Feud round's scoring key looks nothing like a classic quiz's correct-answer field. The `Zod` schema that validates each shape lives in `packages/contracts`, keyed by `gameModeId`, and is the actual source of truth for what's valid; the database column is intentionally opaque. This is what lets [04-game-modes-catalog.md](04-game-modes-catalog.md)'s "adding a mode never needs a migration" claim hold — a new mode adds a new Zod schema and registry entry, not a new table or column.
- **`GAME_SESSION.joinCode` is unique only while the session is `active`/`lobby`**, not globally unique for all time — codes are recycled once a session ends, which keeps them short (important for typing on a phone during a party) without needing a huge keyspace.
- **A `GAME_SESSION` always references the `QUIZ` it was created from, but is a separate row** — editing a quiz after a session has started must never retroactively change an in-progress or historical session. Rounds/Questions are effectively immutable once a session references them (the creator should fork/version a quiz rather than mutate a quiz that has live or historical sessions — worth codifying as an explicit rule once the creator is built, not just an implied one here).
