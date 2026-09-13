# Upload validation and realtime abuse controls

Resolves gaps #4 and #5 from [15-gap-audit-round-2.md](15-gap-audit-round-2.md), grouped as both are "hosted mode accepts input from people the moderator didn't personally vet" concerns — harmless in LAN mode's trusted-room model, real once [11-deployment.md §2](11-deployment.md#2-hosted-mode) is live.

## 1. Upload validation (theme and quiz media)

Applies to `theme.upload` and quiz media attached via `mediaRefs` ([08-api-surface.md §1](08-api-surface.md#1-trpc-routers), [06-data-model.md](06-data-model.md)):

| Rule | Value | Why |
|---|---|---|
| Allowed image MIME types | `image/png`, `image/jpeg`, `image/webp` | Covers every realistic theme/quiz asset; deliberately excludes `image/svg+xml` (SVG can embed script) |
| Allowed audio MIME types | `audio/mpeg`, `audio/ogg`, `audio/wav` | Covers standard clip formats for "Guess the Song"-style modes |
| Max file size | 10 MB (image), 15 MB (audio) | Generous for a short clip/screenshot, small enough that a handful of malicious uploads can't meaningfully fill disk/object storage |
| MIME check | Server-side, by inspecting file bytes (magic numbers), not the client-supplied `Content-Type` header | The client-supplied header is trivially spoofable — never trust it alone |
| Storage | Written to the `mediaStorage` container from [c4/01-context.md](c4/01-context.md) under a random, non-guessable key — never the user-supplied filename | Prevents path traversal and filename-collision issues, and avoids leaking any information through the URL itself |

Enforced at the `theme.upload`/media-attach tRPC procedures themselves ([08-api-surface.md](08-api-surface.md)) — the Zod schemas in `packages/contracts` validate shape (are the required fields present and well-typed), while these byte-level checks are a separate, necessarily non-schema validation step performed in the NestJS handler before anything touches storage.

## 2. Realtime abuse controls

Applies to the Socket.IO events in [08-api-surface.md §2](08-api-surface.md#2-socketio-events--client--server):

- **Per-socket rate limiting on `buzz`, `answerAbcd`, and `session.join`** — a small token-bucket limiter on the gateway (e.g. max 5 `buzz` attempts per second per socket) rejects excess messages with a `RATE_LIMITED` `WsException` rather than processing them. This is deliberately generous relative to any real player's physical reaction speed — the limit exists to catch a buggy or malicious client spamming the channel, not to constrain normal play.
- **`session.join` is additionally capped per session** by `MAX_PLAYERS_PER_SESSION` ([17-session-lifecycle-and-capacity.md](17-session-lifecycle-and-capacity.md)) — a join flood against one session is bounded by that same limit, no separate mechanism needed.
- **No rate limiting on moderator-only events** (`moderator.*`) beyond ordinary authorization ([09-moderator-authorization.md](09-moderator-authorization.md)) — a moderator is a trusted role by the same reasoning [09 §4](09-moderator-authorization.md#4-what-this-model-deliberately-does-not-solve) already applies to override abuse; rate-limiting a trusted operator's own controls would only make the host's job harder for no security benefit.
- **Implementation placement**: the rate limiter lives in `SessionGateway` (`apps/backend/src/game/application/session.gateway.ts`) as a guard applied per `@SubscribeMessage` handler, not as global Socket.IO middleware — keeping it colocated with the handlers it protects, consistent with how the rest of the gateway is organized.

## 3. What this deliberately does not solve

CAPTCHA, IP-based blocking, and DDoS mitigation are explicitly out of scope — they belong at the hosting platform's edge (most PaaS providers, per [11-deployment.md §2](11-deployment.md#2-hosted-mode), offer this), not in application code. This document covers application-level abuse of legitimate connections, not network-level attacks.
