# C4 — Level 1: System Context

Shows QuizGame as a whole and its relationships with users and external systems.

```mermaid
C4Context
    title QuizGame — System Context

    Person(moderator, "Moderator / Host", "Runs the game session, adjudicates answers, awards points")
    Person(player, "Player", "Joins a session from a phone/laptop, buzzes in and answers")
    Person(author, "Quiz author", "Builds quizzes, competitions, and visual themes in the creator")

    System(quizGame, "QuizGame", "Application for running live quizzes/games: lobby, sessions, scoring, creator, themes")

    System_Ext(mediaStorage, "File storage", "Holds theme assets and question media (audio/images) — local disk or cloud object storage")
    System_Ext(hostingPlatform, "Hosting platform", "The runtime environment in global mode (cloud) — an alternative to running locally on a LAN")

    Rel(moderator, quizGame, "Creates/runs the session", "HTTPS / WebSocket")
    Rel(player, quizGame, "Joins the lobby, buzzes in, answers", "HTTPS / WebSocket")
    Rel(author, quizGame, "Builds quizzes and themes", "HTTPS")
    Rel(quizGame, mediaStorage, "Reads/writes theme and media assets", "Filesystem / Object Storage API")
    Rel(quizGame, hostingPlatform, "Deployed in global mode", "Deploy")
```

## Key architectural decision from this level

The system must behave identically regardless of whether `hostingPlatform` is the moderator's own laptop on a LAN or an external cloud provider — hence the requirement for full configurability through environment variables and no hard dependency on a specific provider (see [00-assumptions.md](../00-assumptions.md#21-deployment--availability)).
