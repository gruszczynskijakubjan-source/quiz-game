import type { PlayerRole } from "@quiz-game/contracts";

const STORAGE_KEY = "quiz-game.session-identity";

/**
 * The client-side half of the rejoin story (docs/00-assumptions.md §3.2):
 * without this, closing a tab or losing the connection stranded a player
 * at the "create or join" screen with no way back into a session they'd
 * already joined. Holds just enough to call `rejoinSession` — the server
 * is the source of truth for everything else once reconnected.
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

  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(identity));
}

export function loadSessionIdentity(): StoredSessionIdentity | null {
  if (typeof window === "undefined") {
    return null;
  }

  const raw = window.localStorage.getItem(STORAGE_KEY);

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

  window.localStorage.removeItem(STORAGE_KEY);
}
