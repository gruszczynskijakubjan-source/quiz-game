# Library choices — Node.js + TypeScript (backend and frontend)

Decision: **Node.js/TypeScript backend + TypeScript frontend (SPA)**. This document proposes concrete libraries per concern, with emphasis on **unifying backend and frontend** (one language, shared types/contracts, a consistent code-quality toolchain) — directly supporting [00-assumptions.md §2.2](00-assumptions.md#22-code-quality).

## 1. Monorepo — holds everything together

| Choice | Why |
|---|---|
| **pnpm workspaces** (package manager) | Faster and leaner than npm/yarn, native workspace support, the standard for modern TS monorepos |
| **Turborepo** (build/cache orchestration) | Single-file config (`turbo.json`), caches tasks (build/test/lint) across packages, much lighter to set up than Nx — plenty for 3 packages (`backend`, `frontend`, `contracts`) |

```
quiz-game/
├── apps/
│   ├── backend/      # API + Game Engine + WebSocket
│   └── frontend/     # SPA
├── packages/
│   └── contracts/    # shared DTO types, validation schemas, WS event definitions
├── package.json
├── pnpm-workspace.yaml
└── turbo.json
```

## 2. Backend ↔ frontend contract — the single most important "unifying" decision

This is central to "self-documenting" code: types must never drift between layers.

| Choice | Why |
|---|---|
| **Zod** (validation schemas + type inference) in `packages/contracts` | A single source of truth: define a schema once (`BuzzEventSchema`), and get **both** a TypeScript type (`z.infer<...>`) **and** runtime validation on both sides (the backend validates incoming events, the frontend gets a type guarantee) — eliminates hand-copied interfaces and magic field-name strings |
| **tRPC** for the REST/RPC layer ("administrative" operations: creating a quiz, a session, joining) | Full end-to-end typing without code generation (unlike OpenAPI) and without writing a separate HTTP client — a frontend call (`trpc.session.create.mutate(...)`) is typed exactly like the backend function it calls. Alternative: REST + OpenAPI (`openapi-typescript`) if you want a more "textbook", universally recognizable REST API for the portfolio — tRPC moves faster in development, REST is more broadly recognizable |
| **Shared WebSocket event types** in `packages/contracts` (tRPC doesn't naturally fit this WS pub/sub shape) | Backend and frontend import the same `BuzzerQueueUpdatedEvent`, `QuestionStateChangedEvent` definitions from one place — zero duplicated event names |

## 3. Backend

| Concern | Choice | Why |
|---|---|---|
| **HTTP framework / DI** | **NestJS** (on Express or Fastify underneath — Fastify as the adapter for performance) | A built-in Dependency Injection container, modules, decorators — enforces the Controller/Service/Repository split almost automatically, directly delivering the SOLID requirement. Plain Express is too low-level — DI, validation, and module structure would all have to be built by hand, raising the risk of architectural drift |
| **WebSocket / realtime** | **Socket.IO** (`@nestjs/websockets` + the Socket.IO adapter) | Native integration with NestJS (Gateways), built-in room support — maps cleanly onto `session:{code}` from the [Elixir vs TypeScript comparison](02-backend-frontend-split-elixir-vs-typescript.md). For horizontal scaling: **`@socket.io/redis-adapter`**, once multiple backend instances are needed |
| **ORM / database** | **Prisma** + **PostgreSQL** | The best DX and typing in the TS ecosystem (types generated from the schema), readable migrations, and the `schema.prisma` file is largely self-documenting — supports the "self-documenting code" requirement |
| **HTTP input validation** | **Zod** (via `nestjs-zod` instead of the built-in `class-validator`) | Consistency with the contracts layer (section 2) — one validation mechanism across the whole project instead of two different ones (class-validator for REST, Zod for WS) |
| **Configuration (LAN vs hosted)** | **`@nestjs/config`** + Zod to validate environment variables | Enforces at startup that required env vars are set and correctly typed — no "magic" fallbacks buried in code |
| **Logging** | **Pino** (`nestjs-pino`) | Fast, structured JSON logs — readable both locally (LAN) and in hosted log aggregators |

## 4. Frontend

| Concern | Choice | Why |
|---|---|---|
| **UI framework** | **React 18 + TypeScript**, **Vite** bundler | The fastest dev loop, native TS support, and the largest ecosystem for animation and realtime work |
| **Game (client) state** | **Zustand** | Far less boilerplate than Redux, while still giving an explicit, testable structure (e.g. a dedicated store for the game session, a separate one for lobby UI) — avoids "chaotic" `useState` scattered across components |
| **Server state / WS sync** | **TanStack Query** (for the REST/tRPC side) + a thin custom Socket.IO adapter feeding events into the Zustand store | TanStack Query gives caching/retry/loading states "for free" for REST/RPC calls; WS events update live game state — splitting these two mechanisms reflects their different nature (request/response vs event stream) |
| **"Fireworks" — animation** | **Framer Motion** (UI transitions, component enter/exit, an animated buzzer) + **Canvas/WebGL via PixiJS or plain Canvas API**, reserved for theme-specific special effects (e.g. particles, the progressive image reveal) | Framer Motion covers ~90% of the need (smooth UI) without leaving declarative React; Pixi/Canvas only where the DOM genuinely isn't enough (many animated elements at once, pixel-level effects) — don't mix the two without a reason |
| **Styling + theme engine** | **Tailwind CSS** for utility-level UI + **CSS Custom Properties** as the "theme contract" (a theme = a set of CSS variables + assets + a JSON config, loaded at runtime) | Tailwind doesn't block dynamic theme swapping, because a theme operates at the CSS-variable level (`--theme-accent`, `--theme-font-display`), which Tailwind itself consumes. This directly implements the "theme contract" from [00-assumptions.md §3.6](00-assumptions.md#36-themes), including the requirement that authoring a theme stay simple — see section 6 below |
| **Component testing** | **Vitest + React Testing Library** | Vitest shares configuration with Vite (same engine under the hood), faster than Jest in this setup |

## 5. Shared across the monorepo — enforcing code quality

This is where the rules from [00-assumptions.md §2.2](00-assumptions.md#22-code-quality) get **enforced**, not just remembered.

| Tool | Rule / role |
|---|---|
| **ESLint** + `@typescript-eslint` | `no-magic-numbers` (enabled and enforced), `no-explicit-any`, `explicit-function-return-type` — zero default `any`, zero unnamed numbers in code |
| **`eslint-plugin-sonarjs`** | Flags excessive function complexity, duplicated logic, deep nesting — polices SOLID/Single Responsibility at the linter level, not only in code review |
| **Prettier** | Formatting, so review time is spent on logic, not style |
| **Husky + lint-staged** | Blocks a commit if lint/tests fail — discipline enforced by tooling, not just good intentions |
| **TypeScript `strict: true`** (a shared `tsconfig.base.json`) | `strictNullChecks`, `noImplicitAny`, `noUncheckedIndexedAccess` — squeezes maximum documentation value out of the type system |
| **Vitest** (the same runner on backend and frontend) | One test mechanism across the whole repo instead of Jest on the backend and something else on the frontend |

## 6. The theme authoring requirement, concretely

Per [00-assumptions.md §3.6](00-assumptions.md#36-themes), authoring a new theme in the creator must be as simple as possible, and the app ships with **Astra Signal** as its default theme. That translates into two concrete pieces of the design:

- The **theme contract** (`packages/contracts/theme.ts`, a Zod schema) stays intentionally small and flat — a bounded set of named tokens (`accentColor`, `fontDisplay`, `fontBody`, `soundBuzz`, `backgroundImage`, …), never an open-ended styling API. A small, closed contract is what makes a friendly form-based editor possible in the first place; a sprawling one would force hand-written config as the only realistic path.
- The frontend's **theme editor** in the quiz creator is a form over that same schema — color pickers, a curated font dropdown (Google Fonts subset), drag-and-drop asset upload — that serializes directly to a theme config the `Theme Rendering Engine` already knows how to consume. No code, no hand-written JSON, for the common case.
- **Astra Signal** ships as a built-in theme package (same format any user-authored theme uses) and is the default selection for a newly created quiz, satisfying the "default look" requirement without any special-casing in the rendering engine.

## 7. Stack summary

```
Backend:    NestJS (Fastify) + Socket.IO + Prisma/PostgreSQL + Zod + Pino
Frontend:   React + Vite + Zustand + TanStack Query + Framer Motion + Tailwind
Shared:     Zod schemas in packages/contracts, tRPC for REST/RPC, TypeScript strict
Quality:    ESLint (no-magic-numbers, sonarjs) + Prettier + Husky + Vitest everywhere
Monorepo:   pnpm workspaces + Turborepo
Theming:    Small, form-editable Zod theme contract; "Astra Signal" ships as the default theme
```

Everything in one language (TypeScript), with one source of truth for types (`packages/contracts`) and one code-quality toolchain for the whole project — this directly answers the need to "unify" backend and frontend.
