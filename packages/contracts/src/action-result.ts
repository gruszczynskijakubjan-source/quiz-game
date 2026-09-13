/**
 * Generic ack payload for any Socket.IO action (lobby or in-game) that needs
 * a typed success/error response instead of relying on a thrown
 * WsException, which leaves a client's ack callback hanging on failure —
 * see docs/08-api-surface.md §2 and the rationale in
 * apps/backend/src/game/application/session.gateway.ts's runAction helper.
 */
export type ActionResult<TData extends object = object> =
  | ({ readonly ok: true } & TData)
  | { readonly ok: false; readonly code: string; readonly message: string };
