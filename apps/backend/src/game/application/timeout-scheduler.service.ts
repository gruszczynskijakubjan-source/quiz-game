import { Injectable, Logger } from "@nestjs/common";

/**
 * The Timeout Scheduler from docs/c4/03-components-game-engine.md: manages
 * a single cancellable delayed callback per session (ABCD auto-open,
 * ABCD auto-close, future per-player/team penalty timers). Knows nothing
 * about game rules or broadcasting — SessionGateway supplies the callback,
 * this class only owns "run this once, later, unless cancelled first",
 * which is what makes docs/07-realtime-flow-and-resilience.md's
 * cancel-on-manual-action rule a one-line call from any handler.
 */
@Injectable()
export class TimeoutSchedulerService {
  private readonly timeoutsBySessionCode = new Map<string, NodeJS.Timeout>();
  private readonly logger = new Logger(TimeoutSchedulerService.name);

  public schedule(sessionCode: string, delayMs: number, callback: () => void): void {
    this.cancel(sessionCode);

    const handle = setTimeout(() => {
      this.timeoutsBySessionCode.delete(sessionCode);
      // A timer fires outside any request, so an error here would
      // otherwise go uncaught and take the whole server — every game on
      // it — down with it.
      try {
        callback();
      } catch (error) {
        this.logger.error(
          `Timer for session ${sessionCode} failed: ${String(error)}`,
          error instanceof Error ? error.stack : undefined,
        );
      }
    }, delayMs);

    this.timeoutsBySessionCode.set(sessionCode, handle);
  }

  public cancel(sessionCode: string): void {
    const existing = this.timeoutsBySessionCode.get(sessionCode);

    if (existing !== undefined) {
      clearTimeout(existing);
      this.timeoutsBySessionCode.delete(sessionCode);
    }
  }

  public hasPending(sessionCode: string): boolean {
    return this.timeoutsBySessionCode.has(sessionCode);
  }
}
