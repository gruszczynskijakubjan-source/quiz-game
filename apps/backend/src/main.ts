import "reflect-metadata";
import { NestFactory } from "@nestjs/core";
import { FastifyAdapter, NestFastifyApplication } from "@nestjs/platform-fastify";
import { AppModule } from "./app.module.js";

const DEFAULT_PORT = 3000;
const LISTEN_ON_ALL_INTERFACES = "0.0.0.0";

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create<NestFastifyApplication>(
    AppModule,
    new FastifyAdapter(),
  );

  const port = Number(process.env["PORT"] ?? DEFAULT_PORT);

  // Binding to 0.0.0.0 (not just localhost) is what makes LAN mode work:
  // other devices on the network can reach the host by its LAN IP.
  await app.listen(port, LISTEN_ON_ALL_INTERFACES);
}

void bootstrap();
