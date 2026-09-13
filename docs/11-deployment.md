# Deployment

Resolves gap #8 from [05-architecture-gaps.md](05-architecture-gaps.md). Covers both modes required by [00-assumptions.md §2.1](00-assumptions.md#21-deployment--availability) with **one artifact, two run targets** — never two separate codebases or build pipelines.

## 1. LAN mode

```mermaid
C4Deployment
    title QuizGame — LAN deployment

    Deployment_Node(laptop, "Host's laptop", "Windows/macOS/Linux") {
        Deployment_Node(dockerLocal, "Docker Desktop (or native processes)") {
            Container(backendLocal, "Backend", "Node.js process", "apps/backend, bound to 0.0.0.0")
            ContainerDb(dbLocal, "PostgreSQL", "Docker container or local install")
        }
        Container(frontendLocal, "Frontend", "Vite dev server or a static build served locally")
    }
    Deployment_Node(phone1, "Player's phone", "Any browser") {
        Container(clientA, "Web Client")
    }
    Deployment_Node(phone2, "Player's phone", "Any browser") {
        Container(clientB, "Web Client")
    }

    Rel(clientA, backendLocal, "HTTP/WebSocket over LAN", "ws://<laptop-ip>:3000")
    Rel(clientB, backendLocal, "HTTP/WebSocket over LAN", "ws://<laptop-ip>:3000")
    Rel(backendLocal, dbLocal, "Prisma")
```

- `docker-compose.yml` (to be added alongside the scaffold) runs Postgres + backend locally with one command; the frontend runs via `pnpm --filter frontend dev` or as a static build served by the backend itself for true single-process LAN simplicity.
- Binding to `0.0.0.0` (already done in `apps/backend/src/main.ts`) plus telling players "open `http://<host's LAN IP>:<port>`" is the entire LAN story — no service discovery, no mDNS, no extra infrastructure. The moderator reads their own IP off their OS network settings; documenting that one step for end users belongs in a future user-facing README, not this architecture doc.
- No internet access is required for LAN mode — this is a hard constraint worth stating explicitly, since it rules out any hosted-only dependency creeping into the request path when running locally (e.g. a font or asset CDN load is fine to fail gracefully, but must never block gameplay).

## 2. Hosted mode

```mermaid
C4Deployment
    title QuizGame — hosted deployment

    Deployment_Node(cloud, "Cloud provider (Railway/Render/Fly.io)") {
        Deployment_Node(backendContainer, "Backend container") {
            Container(backendHosted, "Backend", "Node.js process", "apps/backend, same image as LAN mode")
        }
        Deployment_Node(dbManaged, "Managed PostgreSQL") {
            ContainerDb(dbHosted, "PostgreSQL")
        }
        Deployment_Node(cdn, "Static hosting / CDN") {
            Container(frontendHosted, "Frontend build", "Static assets (Vite build output)")
        }
    }
    Deployment_Node(browser, "Any browser, anywhere") {
        Container(clientRemote, "Web Client")
    }

    Rel(clientRemote, cdn, "Loads the SPA", "HTTPS")
    Rel(clientRemote, backendHosted, "API + WebSocket", "HTTPS/WSS")
    Rel(backendHosted, dbHosted, "Prisma")
```

- Same backend Docker image as LAN mode — the only difference is which environment variables are set (see §3) and that Postgres is managed rather than a local container.
- The backend exposes `GET /health` (`apps/backend/src/health/health.controller.ts`) as the liveness/readiness probe every PaaS provider named above expects before routing traffic to a new deploy or restarting a hung instance. Currently confirms the process itself is up; extend it to also ping the database once Prisma is wired in (§4) — a process that's alive but can't reach its database should fail the probe, not pass it.
- Frontend is built once (`pnpm --filter frontend build`) and served as static assets from a CDN/static host, separately from the backend — matches the container split in [c4/02-containers.md](c4/02-containers.md) and avoids paying for a Node process just to serve static files.
- WSS (TLS-terminated WebSocket) is required in hosted mode — most PaaS providers terminate TLS at the edge automatically; nothing app-specific is needed beyond using `wss://` on the client when `location.protocol === 'https:'`.

## 3. Environment variables

Extends `apps/backend/src/config/env.ts`, which today only validates `PORT`, `DATABASE_URL`, `CORS_ORIGIN`. To add as the reconnection and moderator-auth features from [07](07-realtime-flow-and-resilience.md)/[09](09-moderator-authorization.md) get implemented:

| Variable | LAN default | Hosted requirement | Purpose |
|---|---|---|---|
| `PORT` | `3000` | provider-assigned | Already implemented |
| `DATABASE_URL` | local Postgres/Docker | managed connection string | Already implemented |
| `CORS_ORIGIN` | `*` (trusted local network) | the exact frontend origin | Already implemented; hosted mode must **not** keep the `*` default — tighten this before the first public deploy |
| `RECONNECT_TOKEN_SECRET` | any local dev value | a real secret, provider-injected | Signs/validates `reconnectToken`s from [07-realtime-flow-and-resilience.md §3](07-realtime-flow-and-resilience.md#3-reconnection-strategy) |
| `SESSION_JOIN_CODE_LENGTH` | shorter (fewer concurrent sessions on a LAN party) | longer (more concurrent hosted sessions → needs a bigger keyspace) | Configurable rather than hard-coded, per the no-magic-numbers rule in [00-assumptions.md §2.2](00-assumptions.md#22-code-quality) |

All are validated by the same Zod `envSchema` pattern already established — a missing or malformed value fails startup immediately rather than surfacing as a confusing runtime error, in either mode. Local development copies `.env.example` (checked into the repo, containing every variable name with a safe placeholder/dev-appropriate value, never a real secret) to a git-ignored `.env` — `RECONNECT_TOKEN_SECRET` and `DATABASE_URL` are the two that must never be committed with a real value; `.gitignore` already excludes `.env*` at the repo root. In hosted mode, secrets are injected by the platform's own secret store (Railway/Render/Fly.io all provide one) — never baked into the Docker image.

## 4. Database migrations

Resolves gap #6 from [15-gap-audit-round-2.md](15-gap-audit-round-2.md). Prisma's two-command split maps directly onto the LAN/hosted distinction already established:

- **Local development**: `prisma migrate dev` — generates and immediately applies a new migration against the developer's local Postgres, and regenerates the Prisma client so `apps/backend`'s types stay in sync with the schema (the same "types as documentation" principle from [00-assumptions.md §2.2](00-assumptions.md#22-code-quality), applied to the database layer).
- **LAN mode**: the same `prisma migrate dev` flow applies on first run against the moderator's local Postgres container — there's no separate "deploy" step because there's no separate environment.
- **Hosted mode**: `prisma migrate deploy` — applies only already-generated, already-committed migration files, never generates new ones against a live database. Run as an explicit CI/deploy pipeline step (see §5) **before** the new backend image starts serving traffic, so the running code and the schema it expects are never briefly out of sync.
- **Backward-compatible migrations only, once a hosted database has real session history.** A migration that drops or renames a column `SCORE_ENTRY` or `PLAYER` depends on must ship as two migrations across two deploys (add the new shape, backfill, switch reads, then remove the old shape in a later deploy) rather than one breaking change — the same incremental-compatibility discipline already required of the theme schema in [13-theme-schema-versioning.md](13-theme-schema-versioning.md), applied to the database this time.

## 5. CI

A single pipeline (GitHub Actions, since the repo already lives on GitHub) runs on every push: `pnpm install`, `pnpm lint`, `pnpm typecheck`, `pnpm test` (the full suite deferred from Husky's pre-commit hook, per [10-testing-strategy.md §4](10-testing-strategy.md#4-enforcement)), then `pnpm build`. Deployment to the hosted environment is a separate, manually triggered step that runs `prisma migrate deploy` (§4) before restarting the backend — automatic deploy-on-merge is a reasonable later addition, not a v1 requirement.
