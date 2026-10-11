import { Module } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import {
  GameSessionRegistry,
  GameSessionRegistryLimits,
} from "./application/game-session-registry.js";
import {
  SessionLifecycleService,
  SessionLifecycleLimits,
} from "./application/session-lifecycle.service.js";
import { SessionGateway } from "./application/session.gateway.js";
import { RoundOrchestratorService } from "./application/round-orchestrator.service.js";
import { PictureRevealOrchestratorService } from "./application/picture-reveal-orchestrator.service.js";
import { FamiliadaOrchestratorService } from "./application/familiada-orchestrator.service.js";
import { MusicPlaybackOrchestratorService } from "./application/music-playback-orchestrator.service.js";
import { TimeoutSchedulerService } from "./application/timeout-scheduler.service.js";
import { SqliteSessionStore } from "./infrastructure/sqlite-session-store.js";
import { SqliteSessionPersistence } from "./infrastructure/sqlite-session-persistence.js";
import type { Env } from "../config/env.js";

export const GAME_SESSION_REGISTRY_LIMITS = Symbol("GAME_SESSION_REGISTRY_LIMITS");
export const SESSION_LIFECYCLE_LIMITS = Symbol("SESSION_LIFECYCLE_LIMITS");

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
      useFactory: (
        limits: GameSessionRegistryLimits,
        config: ConfigService<Env, true>,
      ): GameSessionRegistry =>
        new GameSessionRegistry(
          limits,
          new SqliteSessionPersistence(
            new SqliteSessionStore(config.get("SESSION_DB_PATH", { infer: true })),
          ),
        ),
      inject: [GAME_SESSION_REGISTRY_LIMITS, ConfigService],
    },
    {
      provide: SESSION_LIFECYCLE_LIMITS,
      useFactory: (config: ConfigService<Env, true>): SessionLifecycleLimits => ({
        maxPlayersPerSession: config.get("MAX_PLAYERS_PER_SESSION", { infer: true }),
      }),
      inject: [ConfigService],
    },
    {
      provide: SessionLifecycleService,
      useFactory: (
        registry: GameSessionRegistry,
        limits: SessionLifecycleLimits,
      ): SessionLifecycleService => new SessionLifecycleService(registry, limits),
      inject: [GameSessionRegistry, SESSION_LIFECYCLE_LIMITS],
    },
    RoundOrchestratorService,
    PictureRevealOrchestratorService,
    FamiliadaOrchestratorService,
    MusicPlaybackOrchestratorService,
    TimeoutSchedulerService,
    SessionGateway,
  ],
  exports: [
    GameSessionRegistry,
    SessionLifecycleService,
    RoundOrchestratorService,
    PictureRevealOrchestratorService,
    FamiliadaOrchestratorService,
    MusicPlaybackOrchestratorService,
    TimeoutSchedulerService,
  ],
})
export class GameModule {}
