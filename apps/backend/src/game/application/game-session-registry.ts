import { Injectable } from "@nestjs/common";
import { BuzzerQueue } from "../domain/buzzer-queue.js";
import { QuestionStateMachine } from "../domain/question-state-machine.js";

export type SessionCode = string;

export class GameSession {
  public readonly buzzerQueue = new BuzzerQueue();
  public readonly currentQuestion = new QuestionStateMachine();

  public constructor(public readonly sessionCode: SessionCode) {}

  public get realtimeRoomName(): string {
    return `session:${this.sessionCode}`;
  }
}

export class UnknownSessionError extends Error {
  public constructor(sessionCode: SessionCode) {
    super(`No active game session for code "${sessionCode}".`);
  }
}

/**
 * In-memory registry giving each session code its own GameSession instance.
 * This is the explicit isolation boundary discussed in
 * docs/02-backend-frontend-split-elixir-vs-typescript.md — Node has no
 * per-session process isolation, so the application layer provides it.
 */
@Injectable()
export class GameSessionRegistry {
  private readonly sessionsByCode = new Map<SessionCode, GameSession>();

  public createSession(sessionCode: SessionCode): GameSession {
    const session = new GameSession(sessionCode);
    this.sessionsByCode.set(sessionCode, session);
    return session;
  }

  public getByCode(sessionCode: SessionCode): GameSession {
    const session = this.sessionsByCode.get(sessionCode);

    if (session === undefined) {
      throw new UnknownSessionError(sessionCode);
    }

    return session;
  }

  public endSession(sessionCode: SessionCode): void {
    this.sessionsByCode.delete(sessionCode);
  }
}
