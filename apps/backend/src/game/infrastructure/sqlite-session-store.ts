import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import type { DatabaseSync as DatabaseSyncType } from "node:sqlite";
import { Logger } from "@nestjs/common";
import type { SessionSnapshot } from "../application/session-snapshot.js";

// Fetched from Node at runtime rather than imported: the test runner's
// bundler does not know "node:sqlite" is built into Node and fails on it.
const { DatabaseSync } = process.getBuiltinModule("node:sqlite");

const MS_PER_DAY = 86_400_000;
const RETENTION_DAYS = 14;

/**
 * The local database every game is saved to, so a server crash or restart
 * never ends a game: the next time anyone asks for the session — usually a
 * player's browser reconnecting on its own — it is loaded back exactly as
 * it was saved. One row per session, holding its snapshot as JSON; SQLite
 * comes with Node itself, so there is nothing extra to install or run.
 */
export class SqliteSessionStore {
  private readonly database: DatabaseSyncType;
  private readonly logger = new Logger(SqliteSessionStore.name);

  public constructor(filePath: string) {
    if (filePath !== ":memory:") {
      mkdirSync(dirname(filePath), { recursive: true });
    }

    this.database = new DatabaseSync(filePath);
    this.database.exec(`
      CREATE TABLE IF NOT EXISTS sessions (
        session_code TEXT PRIMARY KEY,
        snapshot TEXT NOT NULL,
        updated_at INTEGER NOT NULL
      )
    `);
    this.removeOlderThan(Date.now() - RETENTION_DAYS * MS_PER_DAY);
  }

  public save(snapshot: SessionSnapshot): void {
    this.database
      .prepare(
        `INSERT INTO sessions (session_code, snapshot, updated_at) VALUES (?, ?, ?)
         ON CONFLICT(session_code) DO UPDATE SET snapshot = excluded.snapshot, updated_at = excluded.updated_at`,
      )
      .run(snapshot.sessionCode, JSON.stringify(snapshot), snapshot.savedAtEpochMs);
  }

  public load(sessionCode: string): SessionSnapshot | null {
    const row = this.database
      .prepare("SELECT snapshot FROM sessions WHERE session_code = ?")
      .get(sessionCode) as { snapshot: string } | undefined;

    if (row === undefined) {
      return null;
    }

    try {
      return JSON.parse(row.snapshot) as SessionSnapshot;
    } catch (error) {
      this.logger.error(`Saved session ${sessionCode} could not be read: ${String(error)}`);
      return null;
    }
  }

  /** Session codes in use by saved games — new sessions must not reuse one. */
  public has(sessionCode: string): boolean {
    return (
      this.database
        .prepare("SELECT 1 AS found FROM sessions WHERE session_code = ?")
        .get(sessionCode) !== undefined
    );
  }

  private removeOlderThan(epochMs: number): void {
    this.database.prepare("DELETE FROM sessions WHERE updated_at < ?").run(epochMs);
  }
}
