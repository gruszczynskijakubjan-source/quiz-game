import { Module } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { GameSessionRegistry, GameSessionRegistryLimits } from "./application/game-session-registry.js";
import { SessionGateway } from "./application/session.gateway.js";
import type { Env } from "../config/env.js";

export const GAME_SESSION_REGISTRY_LIMITS = Symbol("GAME_SESSION_REGISTRY_LIMITS");

@Module({
  providers: [
    {
      provide: GAME_SESSION_REGISTRY_LIMITS,
      useFactory: (config: ConfigService<Env, true>): GameSessionRegistryLimits => ({
        maxConcurrentSessions: config.get("MAX_CONCURRENT_SESSIONS", { infer: true }),
        sessionIdleTimeoutMs: config.get("SESSION_IDLE_TIMEOUT_MS", { infer: true }),
      }),
      inject: [ConfigService],
    },
    {
      provide: GameSessionRegistry,
      useFactory: (limits: GameSessionRegistryLimits): GameSessionRegistry =>
        new GameSessionRegistry(limits),
      inject: [GAME_SESSION_REGISTRY_LIMITS],
    },
    SessionGateway,
  ],
  exports: [GameSessionRegistry],
})
export class GameModule {}
