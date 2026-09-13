import { z } from "zod";

const DEFAULT_PORT = 3000;

/**
 * Validated at startup so a missing/malformed variable fails fast instead of
 * surfacing as an unexplained runtime error — see docs/00-assumptions.md §2.1
 * (the app must run unmodified in both LAN and hosted mode).
 */
const envSchema = z.object({
  PORT: z.coerce.number().int().positive().default(DEFAULT_PORT),
  DATABASE_URL: z.string().min(1),
  CORS_ORIGIN: z.string().min(1).default("*"),
});

export type Env = z.infer<typeof envSchema>;

export function loadEnv(source: NodeJS.ProcessEnv): Env {
  return envSchema.parse(source);
}
