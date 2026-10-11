import { ERROR_CODES, type ErrorCode, type QuestionPhase } from "@quiz-game/contracts";

const ALLOWED_TRANSITIONS: Readonly<Record<QuestionPhase, ReadonlyArray<QuestionPhase>>> = {
  presenting: ["buzzInPhase"],
  buzzInPhase: ["moderatorResolution"],
  moderatorResolution: ["abcdPhase", "closed"],
  abcdPhase: ["closed"],
  closed: [],
};

export class InvalidQuestionTransitionError extends Error {
  public readonly code: ErrorCode = ERROR_CODES.INVALID_QUESTION_TRANSITION;

  public constructor(from: QuestionPhase, to: QuestionPhase) {
    super(`Cannot transition question from "${from}" to "${to}".`);
  }
}

/**
 * Domain model behind docs/c4/03-components-game-engine.md's Question State
 * Machine. Holds only the phase transitions shared by every game mode
 * (docs/00-assumptions.md §3.4); game-mode-specific behavior belongs in a
 * Game Mode Strategy implementation, not here.
 */
export class QuestionStateMachine {
  private currentPhase: QuestionPhase = "presenting";

  public get phase(): QuestionPhase {
    return this.currentPhase;
  }

  /** Puts a restored session's question straight back in the phase it was saved in. */
  public static inPhase(phase: QuestionPhase): QuestionStateMachine {
    const machine = new QuestionStateMachine();
    machine.currentPhase = phase;
    return machine;
  }

  public transitionTo(nextPhase: QuestionPhase): void {
    const allowedNextPhases = ALLOWED_TRANSITIONS[this.currentPhase];

    if (!allowedNextPhases.includes(nextPhase)) {
      throw new InvalidQuestionTransitionError(this.currentPhase, nextPhase);
    }

    this.currentPhase = nextPhase;
  }
}
