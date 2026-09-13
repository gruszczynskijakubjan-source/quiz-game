# Moderator authorization model

Resolves gap #5 from [05-architecture-gaps.md](05-architecture-gaps.md).

## 1. Core rule

A moderator is not a separate account type — it is a `Player` row with `role = 'moderator'` (see [06-data-model.md](06-data-model.md)). This is a deliberate simplification consistent with [00-assumptions.md §4](00-assumptions.md#4-out-of-scope-for-this-version-later--doesnt-block-architecture): no persistent user accounts for v1, so "moderator" is a **session-scoped capability**, not an identity that exists outside a session.

## 2. How the moderator role is assigned

- **Whoever calls `session.create` (see [08-api-surface.md](08-api-surface.md)) becomes the session's initial moderator**, recorded as `GAME_SESSION.activeModeratorPlayerId`. No separate login step — creating the session *is* the authorization event, same as how joining with a code is enough to become a player.
- **The moderator's authority is checked server-side on every `moderator.*` event and every moderator-only tRPC procedure**, by comparing the calling socket's `playerId` against `activeModeratorPlayerId` (or the co-host set, see §3) — never inferred client-side from which screen is open. A player opening browser dev tools and emitting a raw `moderator.overrideScore` event must be rejected exactly like an unauthenticated request.
- **The moderator's `reconnectToken`, issued at `session.create` time, is the credential that lets a dropped-and-reconnected host resume moderating** — it goes through the identical reconnection flow as a player's token ([07-realtime-flow-and-resilience.md §3](07-realtime-flow-and-resilience.md#3-reconnection-strategy)), which is why "the moderator's own connection is not a special case architecturally" is stated there: authorization is keyed on `PlayerId`, not on socket identity or IP.

## 3. Co-hosting and moderator handoff

Two real scenarios drove this, both already implied by earlier docs but not previously specified:

- **The original host's phone dies mid-game.** Resolution: `session.transferModerator` (tRPC, moderator-only) lets the *current* moderator designate another player in the session as an additional or replacement moderator before they leave. If they vanish without doing this, there is intentionally **no automatic failover** — an unattended session with no moderator simply pauses (no new phase transitions happen) until a moderator reconnects or someone with physical access to the room resolves it out of band. Automatic moderator election is explicitly out of scope: this is a party game with people in one room: a two-second "hey, can someone else host" is a perfectly fine fallback, and building distributed leader election for it would be solving a problem this product doesn't have.
- **Deliberate co-hosting** (two people sharing moderation duty, e.g. one running the screen, one on the mic). Resolution: `activeModeratorPlayerId` becomes `moderatorPlayerIds: PlayerId[]` — a small, additive change to the data model in §1 that this doc calls for but [06-data-model.md](06-data-model.md) doesn't yet reflect (tracked below in §5). Every moderator in the set has identical authority; there is no primary/secondary distinction, keeping the authorization check in §2 a simple set-membership test rather than a priority system.

## 4. What this model deliberately does not solve

- **No protection against a moderator abusing their power** (awarding themselves points, ending the game early out of spite). This is out of scope by design — the moderator is a trusted role by definition in a party game among friends; solving for an adversarial moderator would be solving a social problem, not a technical one, and no amount of architecture fixes a bad host.
- **No cross-session moderator identity.** Being the moderator of one session confers nothing in any other session — consistent with sessions being fully independent and ephemeral.

## 5. Follow-up needed in other docs

[06-data-model.md](06-data-model.md)'s `GAME_SESSION.activeModeratorPlayerId` (singular) should become a `moderatorPlayerIds` array (or a join table, `GAME_SESSION_MODERATOR`, if it needs its own metadata like "added at") to reflect §3's co-hosting decision. Left as a small, tracked follow-up rather than editing that diagram inline here, so this document stays the single place that explains *why* the shape changed.
