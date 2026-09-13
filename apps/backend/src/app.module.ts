import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { GameModule } from "./game/game.module.js";
import { HealthController } from "./health/health.controller.js";
import { loadEnv } from "./config/env.js";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validate: loadEnv,
    }),
    GameModule,
  ],
  controllers: [HealthController],
})
export class AppModule {}
