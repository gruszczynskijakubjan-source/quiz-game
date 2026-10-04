import { Injectable } from "@nestjs/common";
import {
  guessTheMusicAnswerKeySchema,
  guessTheMusicModeConfigSchema,
  type GuessTheMusicAnswerKey,
  type GuessTheMusicModeConfig,
  type MusicPlaybackActionPayload,
} from "@quiz-game/contracts";
import { GameSession } from "./game-session-registry.js";
import { NoActiveRoundError } from "./round-orchestrator.service.js";
import { BuzzerQueue } from "../domain/buzzer-queue.js";
import { QuestionStateMachine } from "../domain/question-state-machine.js";

const FIRST_QUESTION_INDEX = 0;

export interface PresentedMusicQuestionView {
  readonly roundId: string;
  readonly questionId: string;
  readonly answerKey: GuessTheMusicAnswerKey;
  readonly questionNumber: number;
  readonly totalQuestions: number;
  readonly modeConfig: GuessTheMusicModeConfig;
}

/**
 * The "guess-the-music" sibling of PictureRevealOrchestratorService. The
 * fragment's position is kept the way a timed picture reveal is: a base
 * offset plus however long the clock has run since an anchor, with no
 * anchor meaning paused. Every client works the position out from the
 * same server clock, so a fragment playing on several devices stays
 * together, and a client that rejoins picks it up where it is.
 */
@Injectable()
export class MusicPlaybackOrchestratorService {
  public startRound(session: GameSession): PresentedMusicQuestionView {
    const round = session.customQuiz?.rounds[session.currentRoundIndex];

    if (round === undefined) {
      throw new NoActiveRoundError();
    }

    session.activeRound = round;
    session.activeQuestionIndex = FIRST_QUESTION_INDEX;
    return this.beginActiveQuestion(session);
  }

  public hasNextQuestion(session: GameSession): boolean {
    if (session.activeRound === null) {
      return false;
    }

    return session.activeQuestionIndex + 1 < session.activeRound.questions.length;
  }

  public advanceToNextQuestion(session: GameSession): PresentedMusicQuestionView {
    if (session.activeRound === null) {
      throw new NoActiveRoundError();
    }

    session.activeQuestionIndex += 1;
    return this.beginActiveQuestion(session);
  }

  /** How far into the fragment playback is right now, clamped to the clip's length. */
  public currentOffsetMs(session: GameSession): number {
    const clipDurationMs = this.modeConfigFor(session).clipDurationMs;
    const elapsedMs =
      session.musicPlaybackStartEpochMs === null
        ? 0
        : Date.now() - session.musicPlaybackStartEpochMs;

    return Math.round(Math.min(clipDurationMs, session.musicPlaybackOffsetMs + elapsedMs));
  }

  public isPlaying(session: GameSession): boolean {
    return (
      session.musicPlaybackStartEpochMs !== null &&
      this.currentOffsetMs(session) < this.modeConfigFor(session).clipDurationMs
    );
  }

  /** Applies the moderator's play/pause/restart. Returns whether anything changed. */
  public control(session: GameSession, action: MusicPlaybackActionPayload["action"]): boolean {
    session.musicPausedForAnswer = false;

    switch (action) {
      case "play":
        return this.play(session);
      case "pause":
        return this.pause(session);
      case "restart":
        session.musicPlaybackOffsetMs = 0;
        session.musicPlaybackStartEpochMs = Date.now();
        return true;
    }
  }

  /** Stops the fragment while someone answers, remembering to carry on if the answer is rejected. */
  public pauseForAnswer(session: GameSession): boolean {
    if (!this.pause(session)) {
      return false;
    }

    session.musicPausedForAnswer = true;
    return true;
  }

  /** Plays on after a rejection, but only if it was an answer that stopped it. */
  public resumeAfterAnswer(session: GameSession): boolean {
    if (!session.musicPausedForAnswer) {
      return false;
    }

    session.musicPausedForAnswer = false;
    return this.play(session);
  }

  /** The expected answer to the fragment playing, for the moderator's eyes only. */
  public currentAnswerText(session: GameSession): string | null {
    return this.answerKeyFor(session)?.answer ?? null;
  }

  /** Rebuilds the current question's view without changing anything — used to catch a rejoining client up. */
  public currentQuestionView(session: GameSession): PresentedMusicQuestionView | null {
    const question = session.activeQuestion;
    const answerKey = this.answerKeyFor(session);

    if (session.activeRound === null || question === null || answerKey === null) {
      return null;
    }

    return {
      roundId: session.activeRound.id,
      questionId: question.id,
      answerKey,
      questionNumber: session.activeQuestionIndex + 1,
      totalQuestions: session.activeRound.questions.length,
      modeConfig: this.modeConfigFor(session),
    };
  }

  private play(session: GameSession): boolean {
    if (this.isPlaying(session)) {
      return false;
    }

    // A fragment that already ran to the end starts over rather than
    // "playing" zero seconds of silence.
    if (session.musicPlaybackOffsetMs >= this.modeConfigFor(session).clipDurationMs) {
      session.musicPlaybackOffsetMs = 0;
    }

    session.musicPlaybackStartEpochMs = Date.now();
    return true;
  }

  private pause(session: GameSession): boolean {
    if (!this.isPlaying(session)) {
      return false;
    }

    session.musicPlaybackOffsetMs = this.currentOffsetMs(session);
    session.musicPlaybackStartEpochMs = null;
    return true;
  }

  private beginActiveQuestion(session: GameSession): PresentedMusicQuestionView {
    session.buzzerQueue = new BuzzerQueue();
    session.currentQuestion = new QuestionStateMachine();
    session.currentQuestion.transitionTo("buzzInPhase");
    session.musicPlaybackOffsetMs = 0;
    session.musicPlaybackStartEpochMs = Date.now();
    session.musicPausedForAnswer = false;

    const view = this.currentQuestionView(session);

    if (view === null) {
      throw new NoActiveRoundError();
    }

    return view;
  }

  private answerKeyFor(session: GameSession): GuessTheMusicAnswerKey | null {
    const answerKey = session.activeQuestion?.answerKey;
    return answerKey === undefined ? null : guessTheMusicAnswerKeySchema.parse(answerKey);
  }

  private modeConfigFor(session: GameSession): GuessTheMusicModeConfig {
    return guessTheMusicModeConfigSchema.parse(session.activeRound?.modeConfig ?? {});
  }
}
