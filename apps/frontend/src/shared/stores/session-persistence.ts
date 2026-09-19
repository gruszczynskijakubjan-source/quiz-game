import type { PlayerRole } from "@quiz-game/contracts";

const STORAGE_KEY = "quiz-game.session-identity";

/**
 * The client-side half of the rejoin story (docs/00-assumptions.md §3.2):
 * without this, closing a tab or losing the connection stranded a player
 * at the "create or join" screen with no way back into a session they'd
 * already joined. Holds just enough to call `rejoinSession` — the server
 * is the source of truth for everything else once reconnected.
 *
 * Deliberately `sessionStorage`, not `localStorage`: same-origin tabs share
 * one `localStorage`, so two tabs open on different sessions (e.g. a
 * moderator tab and a "test as player" tab from TestModeScreen) would
 * clobber each other's stored identity, and a background tab's socket
 * reconnecting would silently rejoin it into whichever session the other
 * tab last wrote — surfacing as the whole page (theme included) jumping to
 * a different session on a tab switch. `sessionStorage` is scoped to this
 * one tab/browsing context, so each tab only ever rejoins its own session.
 */
export interface StoredSessionIdentity {
  readonly sessionCode: string;
  readonly playerId: string;
  readonly displayName: string;
  readonly role: PlayerRole;
}

export function saveSessionIdentity(identity: StoredSessionIdentity): void {
  if (typeof window === "undefined") {
    return;
  }

  window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(identity));
}

export function loadSessionIdentity(): StoredSessionIdentity | null {
  if (typeof window === "undefined") {
    return null;
  }

  const raw = window.sessionStorage.getItem(STORAGE_KEY);

  if (raw === null) {
    return null;
  }

  try {
    const parsed = JSON.parse(raw) as Partial<StoredSessionIdentity>;

    if (
      typeof parsed.sessionCode !== "string" ||
      typeof parsed.playerId !== "string" ||
      typeof parsed.displayName !== "string" ||
      (parsed.role !== "player" && parsed.role !== "moderator")
    ) {
      return null;
    }

    return {
      sessionCode: parsed.sessionCode,
      playerId: parsed.playerId,
      displayName: parsed.displayName,
      role: parsed.role,
    };
  } catch {
    return null;
  }
}

export function clearSessionIdentity(): void {
  if (typeof window === "undefined") {
    return;
  }

  window.sessionStorage.removeItem(STORAGE_KEY);
}
