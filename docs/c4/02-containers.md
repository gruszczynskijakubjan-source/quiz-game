# C4 — Level 2: Containers

Breaks QuizGame down into deployable units, now with the concrete technology choices from [01-technology-stack.md](../01-technology-stack.md) and [03-libraries-and-tooling.md](../03-libraries-and-tooling.md).

```mermaid
C4Container
    title QuizGame — Containers

    Person(moderator, "Moderator")
    Person(player, "Player")
    Person(author, "Quiz author")

    System_Boundary(quizGame, "QuizGame") {
        Container(webClient, "Web Client", "React 18 + TypeScript SPA (Vite)", "Shared UI for moderator, player, and quiz author — lobby, game, and creator views. Mobile-first for the player view.")

        Container(apiGateway, "API Application", "NestJS (Fastify) + Socket.IO", "Application layer: REST/tRPC endpoints (quiz/session CRUD) and the realtime WebSocket channel (buzz-ins, game state, scoring)")

        Container(gameEngine, "Game Session Engine", "TypeScript domain module (in-process with the API)", "Core logic: session and question state machines, scoring rules, game-mode rules. Detailed at level 3.")

        Container(themeEngine, "Theme Rendering Engine", "Module inside Web Client", "Interprets the 'theme contract' (Zod schema + CSS custom properties) and renders the UI accordingly, with no dependency on game logic")

        ContainerDb(database, "Database", "PostgreSQL (via Prisma)", "Quizzes, questions, themes, session history and results")

        Container(realtimeChannel, "Realtime channel", "Socket.IO rooms (one room per session code)", "Broadcasts game-state changes to every connected client (lobby, buzzer, live scores)")
    }

    System_Ext(mediaStorage, "File storage", "Theme assets, audio, images")

    Rel(moderator, webClient, "Uses", "HTTPS")
    Rel(player, webClient, "Uses", "HTTPS")
    Rel(author, webClient, "Uses (creator)", "HTTPS")

    Rel(webClient, apiGateway, "API calls (create quiz, create session, join)", "tRPC/HTTPS")
    Rel(webClient, realtimeChannel, "Subscribes to game state / sends events (buzz, answer)", "WebSocket (Socket.IO)")

    Rel(apiGateway, gameEngine, "Delegates session/question logic", "in-process call")
    Rel(gameEngine, realtimeChannel, "Publishes game-state changes", "Socket.IO broadcast")
    Rel(apiGateway, database, "Read/write", "Prisma")
    Rel(gameEngine, database, "Writes results and history", "Prisma")

    Rel(webClient, themeEngine, "Renders the active theme", "in-process")
    Rel(apiGateway, mediaStorage, "Reads/writes theme and media assets", "Filesystem / Object Storage API")
    Rel(webClient, mediaStorage, "Fetches theme/media assets", "HTTPS")
```

## Design notes

- **`Game Session Engine` is logically separate from `API Application`**, even though in the first iteration they run in the same Node.js process — this is a module boundary (bounded context), not necessarily a separate process. Extracting it into its own service later is possible without changing the rest of the architecture.
- **`Theme Rendering Engine`** knows nothing about game rules — it only consumes state events (e.g. "show question", "show result") and the "theme contract" (see [00-assumptions.md §3.6](../00-assumptions.md#36-themes)). This is what lets a new theme ship without any application code changes, and it's also what makes the **simplified, form-based theme editor** possible: because the engine only ever consumes a small, flat set of named tokens, an author-facing form can fully populate that contract without hand-written config. The default theme, **Astra Signal**, is just one instance of this same package format.
- **`realtimeChannel`** is called out separately to make explicit that game state is *broadcast*, not polled — critical for the "first to answer" buzzer mode to feel instant. Concretely, it is a Socket.IO room per session code (`session:{code}`); see [02-backend-frontend-split-elixir-vs-typescript.md](../02-backend-frontend-split-elixir-vs-typescript.md) for the reasoning behind this specific choice versus the Elixir/Phoenix alternative.
- In **LAN** mode every container except `Web Client` (which runs in players' browsers) can run on a single machine (e.g. the moderator's laptop); in **hosted** mode the same containers are deployed to a cloud provider — the architecture assumes no difference between the two.
