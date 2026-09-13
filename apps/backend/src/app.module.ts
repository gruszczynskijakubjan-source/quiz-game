import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { GameModule } from "./game/game.module.js";
import { loadEnv } from "./config/env.js";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validate: loadEnv,
    }),
    GameModule,
  ],
})
export class AppModule {}
