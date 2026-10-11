import { z } from "zod";
import { MILLISECONDS_PER_MINUTE } from "../shared/time.js";

const DEFAULT_PORT = 3000;
const DEFAULT_MAX_PLAYERS_PER_SESSION = 40;
const DEFAULT_MAX_TEAMS_PER_SESSION = 12;
const DEFAULT_MAX_CONCURRENT_SESSIONS = 200;
const DEFAULT_SESSION_IDLE_TIMEOUT_MINUTES = 30;
const DEFAULT_SESSION_IDLE_TIMEOUT_MS =
  DEFAULT_SESSION_IDLE_TIMEOUT_MINUTES * MILLISECONDS_PER_MINUTE;

/**
 * Validated at startup so a missing/malformed variable fails fast instead of
 * surfacing as an unexplained runtime error — see docs/00-assumptions.md §2.1
 * (the app must run unmodified in both LAN and hosted mode).
 */
const envSchema = z.object({
  PORT: z.coerce.number().int().positive().default(DEFAULT_PORT),
  DATABASE_URL: z.string().min(1),
  CORS_ORIGIN: z.string().min(1).default("*"),
  RECONNECT_TOKEN_SECRET: z.string().min(1),

  // See docs/17-session-lifecycle-and-capacity.md — LAN deployments should
  // raise MAX_CONCURRENT_SESSIONS well above the hosted-mode default.
  MAX_PLAYERS_PER_SESSION: z.coerce
    .number()
    .int()
    .positive()
    .default(DEFAULT_MAX_PLAYERS_PER_SESSION),
  MAX_TEAMS_PER_SESSION: z.coerce.number().int().positive().default(DEFAULT_MAX_TEAMS_PER_SESSION),
  MAX_CONCURRENT_SESSIONS: z.coerce
    .number()
    .int()
    .positive()
    .default(DEFAULT_MAX_CONCURRENT_SESSIONS),
  // Where every game is saved so a server restart can carry on with it.
  // Tests keep theirs in memory.
  SESSION_DB_PATH: z
    .string()
    .min(1)
    .default(process.env["VITEST"] === undefined ? "data/quiz-game.sqlite" : ":memory:"),
  SESSION_IDLE_TIMEOUT_MS: z.coerce
    .number()
    .int()
    .positive()
    .default(DEFAULT_SESSION_IDLE_TIMEOUT_MS),
});

export type Env = z.infer<typeof envSchema>;

export function loadEnv(source: NodeJS.ProcessEnv): Env {
  return envSchema.parse(source);
}
