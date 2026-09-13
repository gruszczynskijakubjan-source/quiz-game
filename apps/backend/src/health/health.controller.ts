import { Controller, Get } from "@nestjs/common";

interface HealthCheckResponse {
  readonly status: "ok";
  readonly checkedAt: string;
}

/**
 * Liveness/readiness probe for the hosting platform (Railway/Render/Fly.io
 * all expect one — see docs/11-deployment.md §2 and the gap this closes in
 * docs/20-gap-audit-round-3.md). Only confirms the process is up and serving
 * requests for now; extend with a database ping once Prisma is wired in
 * (apps/backend has no schema.prisma yet, see docs/11-deployment.md §4).
 */
@Controller("health")
export class HealthController {
  @Get()
  public check(): HealthCheckResponse {
    return { status: "ok", checkedAt: new Date().toISOString() };
  }
}
