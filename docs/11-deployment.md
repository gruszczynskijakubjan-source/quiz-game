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

All are validated by the same Zod `envSchema` pattern already established — a missing or malformed value fails startup immediately rather than surfacing as a confusing runtime error, in either mode.

## 4. CI

A single pipeline (GitHub Actions, since the repo already lives on GitHub) runs on every push: `pnpm install`, `pnpm lint`, `pnpm typecheck`, `pnpm test` (the full suite deferred from Husky's pre-commit hook, per [10-testing-strategy.md §4](10-testing-strategy.md#4-enforcement)), then `pnpm build`. Deployment to the hosted environment is a separate, manually triggered step for now — automatic deploy-on-merge is a reasonable later addition, not a v1 requirement.
