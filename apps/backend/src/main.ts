import "reflect-metadata";
import { NestFactory } from "@nestjs/core";
import { FastifyAdapter, NestFastifyApplication } from "@nestjs/platform-fastify";
import { AppModule } from "./app.module.js";
import { GameSessionRegistry } from "./game/application/game-session-registry.js";
import { MILLISECONDS_PER_SECOND } from "./shared/time.js";

const DEFAULT_PORT = 3000;
const LISTEN_ON_ALL_INTERFACES = "0.0.0.0";
const SESSION_PRUNE_INTERVAL_SECONDS = 60;
const SESSION_PRUNE_INTERVAL_MS = SESSION_PRUNE_INTERVAL_SECONDS * MILLISECONDS_PER_SECOND;

// One failing game must not end every other game on the server: log
// anything that slips through and keep serving.
process.on("uncaughtException", (error) => {
  console.error("Uncaught exception (server kept running):", error);
});
process.on("unhandledRejection", (reason) => {
  console.error("Unhandled promise rejection (server kept running):", reason);
});

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create<NestFastifyApplication>(AppModule, new FastifyAdapter());

  const port = Number(process.env["PORT"] ?? DEFAULT_PORT);
  const corsOrigin = process.env["CORS_ORIGIN"] ?? "*";

  // The REST side (health check, and any future tRPC endpoints) needs CORS
  // enabled separately from the WebSocket gateway's own `cors` option below
  // — see docs/11-deployment.md §3 for CORS_ORIGIN's LAN vs hosted defaults.
  app.enableCors({ origin: corsOrigin === "*" ? true : corsOrigin });

  // Reaps abandoned lobbies per docs/17-session-lifecycle-and-capacity.md §1 —
  // a single in-process sweep, proportionate to the single-process deployment
  // decided in docs/adr/0002-realtime-transport.md.
  const sessionRegistry = app.get(GameSessionRegistry);
  setInterval(() => sessionRegistry.pruneInactiveSessions(), SESSION_PRUNE_INTERVAL_MS);

  // Binding to 0.0.0.0 (not just localhost) is what makes LAN mode work:
  // other devices on the network can reach the host by its LAN IP.
  await app.listen(port, LISTEN_ON_ALL_INTERFACES);
}

void bootstrap();
