# Technology stack proposal

> Superseded in part by the decision recorded in [03-libraries-and-tooling.md](03-libraries-and-tooling.md): the project goes with **Node.js (backend) + TypeScript (frontend)**, i.e. Option A below. This document is kept as the record of the alternatives that were considered and why.

Criteria derived from [00-assumptions.md](00-assumptions.md):

- Must behave identically in LAN mode (single process on a laptop) and hosted mode (cloud) → prefer one deployable artifact / a small number of services.
- Strong support for real-time communication (WebSocket) — the buzzer must feel instant.
- An ecosystem that favors clean architecture (DI, static typing, testability) — supports the SOLID / no-magic-numbers requirement.
- Portfolio value — technologies common/recognizable enough to be legible to a recruiter, while still allowing real architectural craft to show.

Three realistic options plus one "ambitious" one. Each satisfies the functional requirements — they differ in learning cost, portfolio "wow factor", and hosting convenience.

---

## Option A — TypeScript full-stack (Node.js + React) [chosen]

- **Backend**: Node.js + TypeScript, **NestJS** framework (DI built in, modules, decorators — makes SOLID easy by default) or, more lightweight: Fastify with a hand-rolled DI container.
- **Realtime**: Socket.IO, or plain `ws` plus a custom Pub/Sub layer (matches the `Game Event Publisher` port from C4 level 3).
- **Frontend**: React + TypeScript, Vite, game state via e.g. Zustand/Redux Toolkit; styling e.g. Tailwind + a separate theming layer (CSS variables/tokens loaded dynamically — matches the "theme contract").
- **Database**: PostgreSQL (Docker locally / a SQLite file as a fallback in pure-LAN mode without Docker) via an ORM (Prisma or TypeORM — good type support).
- **Monorepo**: a single repository, e.g. Turborepo/Nx, with `domain`, `api`, `web`, `contracts` packages (shared DTO types) — maps very clearly onto the C4 layers.
- **Hosting**: Railway / Render / Fly.io (easy container deploy for Node + Postgres, cheap or free); LAN mode: `npm run start` on the host's laptop, phones connect over the local network by IP.

**Pros**: one language (TS) across every layer → easier to keep DTO types consistent between backend and frontend (important given how complex the game state is); huge community; lowest barrier to hosting; TypeScript's type system naturally discourages "magic" values.
**Cons**: requires discipline to avoid architecture drift (NestJS helps, but module boundaries still need policing).

---

## Option B — .NET (C#) backend + React frontend

- **Backend**: ASP.NET Core (C#), **SignalR** for realtime (native, very mature, built for exactly this scenario: broadcasting game state to many clients).
- **Frontend**: React + TypeScript (as in Option A), or Blazor if you want one language (C#) end to end — at the cost of Blazor's lower popularity as a portfolio signal.
- **Database**: PostgreSQL or SQL Server via Entity Framework Core.
- **Architecture**: C# + ASP.NET Core naturally leads to Clean Architecture / layering (Domain, Application, Infrastructure, API) — maps very well onto this repo's C4 diagrams, with strong DI built into the framework.
- **Hosting**: Azure App Service / Fly.io / Render (container); LAN: `dotnet run` locally.

**Pros**: C# has very mature tooling for enforcing clean architecture and static analysis (Roslyn analyzers can literally block magic numbers in CI); SignalR is the textbook answer for exactly this kind of live game.
**Cons**: two languages (C# + TS on the frontend) unless you pick Blazor; somewhat less "trendy" in the Polish startup market than Node/TS, though highly valued in enterprise.

---

## Option C — Python (backend) + React frontend

- **Backend**: FastAPI with native **WebSocket** support, or Django Channels if you want a full framework.
- **Frontend**: React + TypeScript.
- **Database**: PostgreSQL via SQLAlchemy 2.0 (fully typed) + Alembic (migrations).
- **Architecture**: FastAPI imposes no structure — you build the Domain/Application/Infra layers yourself, which is good practice for SOLID but requires more discipline than NestJS/ASP.NET provide out of the box.
- **Hosting**: Render / Fly.io / Railway.

**Pros**: Python reads well (fits "readability over brevity"); a good choice if you want to show versatility (a language other than JS in the portfolio) or plan to add anything AI-related later (e.g. generating questions) — a natural fit.
**Cons**: typing in Python is optional/partly "bolted on" (mypy) — easier to end up with impurities than in TS/C#; two languages (Python + TS).

---

## Option D — "Ambitious": Elixir + Phoenix (LiveView)

- **Backend (and optionally part of the frontend)**: Elixir/Phoenix, with **Phoenix Channels** (a framework built exactly for massive realtime; BEAM's actor model is ideal for many concurrent game sessions) and optionally **LiveView** instead of a separate SPA (the server renders the UI, state lives server-side — less JS code).
- **Database**: PostgreSQL via Ecto.
- **Hosting**: Fly.io (Fly's creators have very good support for Phoenix/BEAM, including multi-region).

**Pros**: the most "wow" technology choice for a portfolio (rarity = differentiator); the actor model naturally fits "many independent game sessions running concurrently" (multi-tenancy, see §5 of the assumptions); Phoenix Channels is the textbook solution for a buzzer.
**Cons**: steepest learning curve if you don't already know Elixir/functional programming; a recruiter is less likely to immediately recognize the stack (you have to sell its value yourself); LiveView changes how you think about the frontend (less of a classic SPA) — see [02-backend-frontend-split-elixir-vs-typescript.md](02-backend-frontend-split-elixir-vs-typescript.md) for a concrete code comparison against the TypeScript option.

---

## Decision

The project went with **Option A (TypeScript full-stack)** — see [03-libraries-and-tooling.md](03-libraries-and-tooling.md) for the concrete library choices and rationale, including how backend and frontend are kept in sync through shared contracts.
