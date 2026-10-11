import { Logger } from "@nestjs/common";
import type {
  GameSession,
  SessionCode,
  SessionPersistence,
} from "../application/game-session-registry.js";
import { restoreSession, toSessionSnapshot } from "../application/session-snapshot.js";
import { SqliteSessionStore } from "./sqlite-session-store.js";

/**
 * Connects the session registry to the local SQLite database. A failed
 * write is logged rather than thrown: a game must never stop because a
 * save did not go through.
 */
export class SqliteSessionPersistence implements SessionPersistence {
  private readonly logger = new Logger(SqliteSessionPersistence.name);

  public constructor(private readonly store: SqliteSessionStore) {}

  public save(session: GameSession): void {
    try {
      this.store.save(toSessionSnapshot(session));
    } catch (error) {
      this.logger.error(`Could not save session ${session.sessionCode}: ${String(error)}`);
    }
  }

  public restore(sessionCode: SessionCode): GameSession | null {
    try {
      const snapshot = this.store.load(sessionCode);
      if (snapshot === null) {
        return null;
      }

      this.logger.log(`Restored session ${sessionCode} from the local database`);
      return restoreSession(snapshot);
    } catch (error) {
      this.logger.error(`Could not restore session ${sessionCode}: ${String(error)}`);
      return null;
    }
  }
}
