import { Injectable } from "@nestjs/common";
import { ERROR_CODES, type ErrorCode, type Question } from "@quiz-game/contracts";
import { GameSession } from "./game-session-registry.js";
import { BuzzerQueue } from "../domain/buzzer-queue.js";
import { QuestionStateMachine } from "../domain/question-state-machine.js";
import { createDemoRound } from "../domain/demo-round.js";

const FIRST_QUESTION_INDEX = 0;

export interface PresentedQuestionView {
  readonly roundId: string;
  readonly questionId: string;
  readonly prompt: string;
  readonly options: ReadonlyArray<string>;
  readonly questionNumber: number;
  readonly totalQuestions: number;
}

export class NoActiveRoundError extends Error {
  public readonly code: ErrorCode = ERROR_CODES.NO_ACTIVE_QUESTION;

  public constructor() {
    super("This session has no active round — start the game first.");
  }
}

/**
 * The Round Orchestrator from docs/c4/03-components-game-engine.md: steers
 * a session through the questions in its active round. Reads round content
 * from demo-round.ts for now (see that file's docstring) — everything below
 * it (buzzer/state-machine reset per question, index advancement) is the
 * real, permanent orchestration logic.
 */
@Injectable()
export class RoundOrchestratorService {
  public startRound(session: GameSession): PresentedQuestionView {
    session.activeRound = createDemoRound();
    session.activeQuestionIndex = FIRST_QUESTION_INDEX;
    return this.beginActiveQuestion(session);
  }

  public hasNextQuestion(session: GameSession): boolean {
    if (session.activeRound === null) {
      return false;
    }

    return session.activeQuestionIndex + 1 < session.activeRound.questions.length;
  }

  public advanceToNextQuestion(session: GameSession): PresentedQuestionView {
    if (session.activeRound === null) {
      throw new NoActiveRoundError();
    }

    session.activeQuestionIndex += 1;
    return this.beginActiveQuestion(session);
  }

  private beginActiveQuestion(session: GameSession): PresentedQuestionView {
    const question = session.activeQuestion;

    if (session.activeRound === null || question === null) {
      throw new NoActiveRoundError();
    }

    session.buzzerQueue = new BuzzerQueue();
    session.currentQuestion = new QuestionStateMachine();
    session.currentQuestion.transitionTo("buzzInPhase");

    return {
      roundId: session.activeRound.id,
      questionId: question.id,
      prompt: question.prompt,
      options: this.publicOptionsFor(question),
      questionNumber: session.activeQuestionIndex + 1,
      totalQuestions: session.activeRound.questions.length,
    };
  }

  private publicOptionsFor(question: Question): ReadonlyArray<string> {
    const answerKey = question.answerKey as { options?: ReadonlyArray<string> };
    return answerKey.options ?? [];
  }
}
