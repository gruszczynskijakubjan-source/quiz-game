import { Module } from "@nestjs/common";
import { GameSessionRegistry } from "./application/game-session-registry.js";
import { SessionGateway } from "./application/session.gateway.js";

@Module({
  providers: [GameSessionRegistry, SessionGateway],
  exports: [GameSessionRegistry],
})
export class GameModule {}
