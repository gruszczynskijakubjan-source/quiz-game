import { create } from "zustand";
import type {
  AbcdAnswerEntry,
  BuzzerEntry,
  FamiliadaBoardChangedEvent,
  FamiliadaBoardSlot,
  FamiliadaQuestionPresentedEvent,
  LobbyPlayer,
  LobbyState,
  LobbyTeam,
  MusicPlaybackChangedEvent,
  MusicPlayOn,
  MusicQuestionPresentedEvent,
  PictureModeConfigChangedEvent,
  PictureQuestionPresentedEvent,
  PlayerRole,
  QuestionPhase,
  QuestionPresentedEvent,
  Quiz,
  RejoinSessionResult,
  RevealMode,
  RevealStyle,
  SessionStatus,
  Theme,
  TimerSettingsChangedEvent,
} from "@quiz-game/contracts";
import {
  astraSignalTheme,
  classicQuizModeConfigSchema,
  CLASSIC_QUIZ_GAME_MODE_ID,
  FAMILIADA_GAME_MODE_ID,
  GUESS_THE_PICTURE_GAME_MODE_ID,
  GUESS_THE_MUSIC_GAME_MODE_ID,
} from "@quiz-game/contracts";
import {
  clearSessionIdentity,
  saveSessionIdentity,
  type StoredSessionIdentity,
} from "./session-persistence.js";
import { syncServerClock } from "../time/server-clock.js";

/**
 * The Game Session Store from docs/18-frontend-component-architecture.md §1.
 * Mutated only by the Realtime Client Adapter applying server events — no
 * component writes to it directly, matching docs/adr/0004's request/
 * response-vs-event-stream split.
 */

export interface LocalIdentity {
  readonly playerId: string;
  readonly displayName: string;
  readonly role: PlayerRole;
}

export interface TeamScore {
  readonly teamId: string;
  readonly systemPoints: number;
  readonly manualPoints: number;
}

export interface PlayerScore {
  readonly playerId: string;
  readonly systemPoints: number;
  readonly manualPoints: number;
}

export interface PresentedQuestion {
  readonly roundId: string;
  readonly questionId: string;
  readonly prompt: string;
  readonly mediaUrl?: string;
  readonly options: ReadonlyArray<string>;
  readonly questionNumber: number;
  readonly totalQuestions: number;
}

export interface TimerSettings {
  readonly abcdOpensAutomatically: boolean;
  readonly abcdClosesAutomatically: boolean;
  readonly buzzInTimeoutMs: number;
  readonly abcdTimeoutMs: number;
}

export interface PictureQuestion {
  readonly roundId: string;
  readonly questionId: string;
  readonly imageUrl: string;
  readonly questionNumber: number;
  readonly totalQuestions: number;
  readonly revealMode: RevealMode;
  readonly revealStyle: RevealStyle;
  readonly revealDurationMs: number;
  readonly revealStepPercent: number;
  /** Only set in "timer" mode — the epoch ms a client interpolates reveal progress from. */
  readonly revealStartEpochMs?: number;
}

export interface MusicQuestion {
  readonly roundId: string;
  readonly questionId: string;
  /** Null when this device does not play the fragment (moderator-only rounds, seen by a player). */
  readonly audioUrl: string | null;
  readonly startSeconds: number;
  readonly clipDurationMs: number;
  readonly playOn: MusicPlayOn;
  readonly questionNumber: number;
  readonly totalQuestions: number;
  /** The fragment is this many ms in, plus time since playbackStartEpochMs (server clock) while playing. */
  readonly playbackOffsetMs: number;
  /** Null means paused. */
  readonly playbackStartEpochMs: number | null;
}

export interface FamiliadaQuestion {
  readonly roundId: string;
  readonly questionId: string;
  readonly prompt: string;
  readonly answerCount: number;
  readonly questionNumber: number;
  readonly totalQuestions: number;
  readonly revealedAnswers: ReadonlyArray<FamiliadaBoardSlot>;
  readonly strikes: number;
  readonly controllingPlayerId: string | null;
  readonly isStealPhase: boolean;
  /** Whose turn it is and where the question stands — see familiadaBoardChangedEventSchema's field docs. */
  readonly controllingTeamId: string | null;
  readonly currentAnswererPlayerId: string | null;
  readonly faceoffTeamId: string | null;
  readonly faceoffLeadingAnswerIndex: number | null;
  readonly faceoffAttemptedPlayerIds: ReadonlyArray<string>;
  readonly stealTeamId: string | null;
  readonly isOpponentConferring: boolean;
  readonly isResolved: boolean;
  readonly stealOutcome: "won" | "missed" | null;
  readonly wrongAnswerCount: number;
}

interface GameSessionState {
  readonly sessionCode: string | null;
  readonly sessionStatus: SessionStatus | null;
  readonly localIdentity: LocalIdentity | null;
  readonly players: ReadonlyArray<LobbyPlayer>;
  readonly teams: ReadonlyArray<LobbyTeam>;
  readonly currentGameModeId: string | null;
  readonly currentQuestionPhase: QuestionPhase | null;
  /** Epoch ms the current phase will auto-advance at, if it was opened with a timeout (docs/00-assumptions.md §3.5). Null when the phase has no deadline. */
  readonly phaseDeadlineEpochMs: number | null;
  readonly currentQuestion: PresentedQuestion | null;
  readonly buzzerQueue: ReadonlyArray<BuzzerEntry>;
  readonly teamScores: ReadonlyArray<TeamScore>;
  readonly playerScores: ReadonlyArray<PlayerScore>;
  readonly roundCompleted: boolean;
  /** Defaults to the classic-quiz schema's own defaults so the moderator can review/edit timer settings before the round even starts (docs/00-assumptions.md §3.5). */
  readonly timerSettings: TimerSettings;
  readonly activeTheme: Theme;
  readonly pictureQuestion: PictureQuestion | null;
  /** The moderator-driven reveal's current progress (0-100); "timer" mode ignores this and interpolates from pictureQuestion.revealStartEpochMs instead. */
  readonly pictureRevealPercent: number;
  /** Whether the moderator has enlarged the current picture question to fill every player's screen. */
  readonly pictureFullscreen: boolean;
  /**
   * The moderator's own uploaded quiz, kept client-side only for the round
   * switcher (RoundSwitcher.tsx) to read round labels/modes from — the
   * server never needs to resend it, since currentRoundIndex/totalRounds
   * already say which round is active. Null for a player (who never
   * uploads it) or a session started from the built-in demo round.
   */
  readonly customQuiz: Quiz | null;
  /** Which round of customQuiz is active — moderator.switchRound moves this while the roster/scores stay exactly as they are. */
  readonly currentRoundIndex: number;
  readonly totalRounds: number;
  /** Whether the moderator currently has the scoreboard broadcast to every player's screen — mode-agnostic, unlike pictureFullscreen. */
  readonly scoreboardBroadcastVisible: boolean;
  readonly familiadaQuestion: FamiliadaQuestion | null;
  /** The "guess-the-music" question on screen, if any. */
  readonly musicQuestion: MusicQuestion | null;
  /** The full board's real text/points, sent only to the moderator's own socket (familiadaAnswerKeyRevealedEvent) — never present for a player. */
  readonly familiadaAnswerKey: ReadonlyArray<FamiliadaBoardSlot> | null;
  /** The moderator's code for getting back into the session from any browser — null for everyone else. */
  readonly moderatorSecret: string | null;
  /** Players whose answer was rejected on the question in progress; they may not buzz again until the next one. */
  readonly rejectedPlayerIds: ReadonlyArray<string>;
  /** The answer to the question on screen — only ever set for the moderator. */
  readonly moderatorAnswer: { readonly questionId: string; readonly text: string } | null;
  /** The right answer, shown to everyone once the question with this id has closed. */
  readonly revealedAnswer: RevealedAnswer | null;
  /** This player's own ABCD pick for the question with this id — kept here so a refresh doesn't forget it. */
  readonly ownAbcdAnswer: { readonly questionId: string; readonly optionIndex: number } | null;
  /** The moderator's live list of who picked what, for the question with this id. */
  readonly moderatorAbcdAnswers: ModeratorAbcdAnswers | null;
  /** Whether the session's quiz opens with Familiada, for a player who has no copy of the quiz to tell. */
  readonly sessionOpensWithFamiliada: boolean;
  /** The moderator's hurry-up countdown on every screen, on the server's clock — null when none is running. */
  readonly moderatorCountdown: ModeratorCountdown | null;
  /** Set when the moderator removed this browser from its session, so the join form can say why it is back. */
  readonly wasKicked: boolean;
  /** Set by TestModeScreen right after creating a session — lets WaitingRoom's moderator controls skip the "wait for a second player" gate so every feature is clickable solo. */
  readonly isTestSession: boolean;

  setLocalIdentity: (sessionCode: string, identity: LocalIdentity) => void;
  applyLobbyState: (lobby: LobbyState) => void;
  setSessionStatus: (status: SessionStatus) => void;
  leaveSession: () => void;
  setQuestionPhase: (phase: QuestionPhase, phaseDeadlineEpochMs?: number) => void;
  setQuestionPresented: (event: QuestionPresentedEvent) => void;
  setBuzzerQueue: (entries: ReadonlyArray<BuzzerEntry>) => void;
  setTeamScore: (score: TeamScore) => void;
  setPlayerScore: (score: PlayerScore) => void;
  setRoundCompleted: () => void;
  setActiveGameMode: (gameModeId: string) => void;
  setTimerSettings: (settings: TimerSettingsChangedEvent) => void;
  setActiveTheme: (theme: Theme) => void;
  setPictureQuestionPresented: (event: PictureQuestionPresentedEvent) => void;
  setPictureRevealPercent: (percent: number, revealStartEpochMs?: number | null) => void;
  setRejectedPlayerIds: (playerIds: ReadonlyArray<string>) => void;
  setModeratorAnswer: (questionId: string, text: string) => void;
  setRevealedAnswer: (answer: RevealedAnswer) => void;
  setOwnAbcdAnswer: (questionId: string, optionIndex: number) => void;
  setModeratorAbcdAnswers: (answers: ModeratorAbcdAnswers) => void;
  setSessionOpensWithFamiliada: (opensWithFamiliada: boolean) => void;
  setPictureModeConfig: (event: PictureModeConfigChangedEvent) => void;
  setPictureFullscreen: (enabled: boolean) => void;
  setMusicQuestionPresented: (event: MusicQuestionPresentedEvent) => void;
  setMusicPlayback: (event: MusicPlaybackChangedEvent) => void;
  setCustomQuiz: (quiz: Quiz | null) => void;
  setRoundChanged: (roundIndex: number, totalRounds: number) => void;
  setScoreboardBroadcastVisible: (visible: boolean) => void;
  setFamiliadaQuestionPresented: (event: FamiliadaQuestionPresentedEvent) => void;
  setFamiliadaBoardChanged: (event: FamiliadaBoardChangedEvent) => void;
  setFamiliadaAnswerKeyRevealed: (answers: ReadonlyArray<FamiliadaBoardSlot>) => void;
  setTestSession: (isTestSession: boolean) => void;
  setModeratorSecret: (moderatorSecret: string | null) => void;
  hydrateFromRejoin: (result: RejoinSessionResult) => void;
  setModeratorCountdown: (countdown: ModeratorCountdown | null) => void;
  /** Leaves the session because the moderator removed this player, and remembers why. */
  markKicked: () => void;
  dismissKickedNotice: () => void;
}

export interface ModeratorCountdown {
  readonly endsAtEpochMs: number;
  readonly durationMs: number;
}

const INITIAL_STATE = {
  sessionCode: null,
  sessionStatus: null,
  localIdentity: null,
  players: [],
  teams: [],
  currentGameModeId: null,
  currentQuestionPhase: null,
  phaseDeadlineEpochMs: null,
  currentQuestion: null,
  buzzerQueue: [],
  teamScores: [],
  playerScores: [],
  roundCompleted: false,
  timerSettings: classicQuizModeConfigSchema.parse({}),
  activeTheme: astraSignalTheme,
  pictureQuestion: null,
  musicQuestion: null,
  pictureRevealPercent: 0,
  pictureFullscreen: false,
  customQuiz: null,
  currentRoundIndex: 0,
  totalRounds: 1,
  scoreboardBroadcastVisible: false,
  moderatorCountdown: null,
  wasKicked: false,
  familiadaQuestion: null,
  familiadaAnswerKey: null,
  moderatorSecret: null,
  rejectedPlayerIds: [],
  moderatorAnswer: null,
  revealedAnswer: null,
  ownAbcdAnswer: null,
  moderatorAbcdAnswers: null,
  sessionOpensWithFamiliada: false,
  isTestSession: false,
} as const;

export const useGameSessionStore = create<GameSessionState>((set) => ({
  ...INITIAL_STATE,

  setLocalIdentity: (sessionCode, identity): void => {
    set({ sessionCode, localIdentity: identity });
    saveSessionIdentity({ sessionCode, ...identity });
  },

  applyLobbyState: (lobby): void => {
    set({
      sessionCode: lobby.sessionCode,
      sessionStatus: lobby.status,
      players: lobby.players,
      teams: lobby.teams,
    });
  },

  setSessionStatus: (status): void => {
    set({ sessionStatus: status });
  },

  leaveSession: (): void => {
    set(INITIAL_STATE);
    clearSessionIdentity();
  },

  markKicked: (): void => {
    set({ ...INITIAL_STATE, wasKicked: true });
    clearSessionIdentity();
  },

  dismissKickedNotice: (): void => {
    set({ wasKicked: false });
  },

  setModeratorCountdown: (countdown): void => {
    set({ moderatorCountdown: countdown });
  },

  setQuestionPhase: (phase, phaseDeadlineEpochMs): void => {
    set({ currentQuestionPhase: phase, phaseDeadlineEpochMs: phaseDeadlineEpochMs ?? null });
  },

  setQuestionPresented: (event): void => {
    set({
      rejectedPlayerIds: [],
      currentQuestion: {
        roundId: event.roundId,
        questionId: event.questionId,
        prompt: event.prompt,
        ...(event.mediaUrl !== undefined ? { mediaUrl: event.mediaUrl } : {}),
        options: event.options,
        questionNumber: event.questionNumber,
        totalQuestions: event.totalQuestions,
      },
      pictureQuestion: null,
      currentQuestionPhase: "buzzInPhase",
      phaseDeadlineEpochMs: null,
      buzzerQueue: [],
      roundCompleted: false,
      timerSettings: {
        abcdOpensAutomatically: event.abcdOpensAutomatically,
        abcdClosesAutomatically: event.abcdClosesAutomatically,
        buzzInTimeoutMs: event.buzzInTimeoutMs,
        abcdTimeoutMs: event.abcdTimeoutMs,
      },
    });
  },

  setBuzzerQueue: (entries): void => {
    // Mirrors the backend cancelling the buzz-in auto-advance timer the
    // moment anyone buzzes in (session.gateway.ts's handleBuzz) — the
    // countdown would otherwise keep ticking down toward a deadline that
    // no longer does anything server-side.
    set({ buzzerQueue: entries, ...(entries.length > 0 ? { phaseDeadlineEpochMs: null } : {}) });
  },

  setTeamScore: (score): void => {
    set((state) => ({
      teamScores: [
        ...state.teamScores.filter((existing) => existing.teamId !== score.teamId),
        score,
      ],
    }));
  },

  setPlayerScore: (score): void => {
    set((state) => ({
      playerScores: [
        ...state.playerScores.filter((existing) => existing.playerId !== score.playerId),
        score,
      ],
    }));
  },

  setRoundCompleted: (): void => {
    set({ roundCompleted: true });
  },

  setActiveGameMode: (gameModeId): void => {
    set({ currentGameModeId: gameModeId, currentQuestionPhase: "presenting", buzzerQueue: [] });
  },

  setTimerSettings: (settings): void => {
    set({
      timerSettings: {
        abcdOpensAutomatically: settings.abcdOpensAutomatically,
        abcdClosesAutomatically: settings.abcdClosesAutomatically,
        buzzInTimeoutMs: settings.buzzInTimeoutMs,
        abcdTimeoutMs: settings.abcdTimeoutMs,
      },
    });
  },

  setActiveTheme: (theme): void => {
    set({ activeTheme: theme });
  },

  setPictureQuestionPresented: (event): void => {
    set({
      rejectedPlayerIds: [],
      pictureQuestion: {
        roundId: event.roundId,
        questionId: event.questionId,
        imageUrl: event.imageUrl,
        questionNumber: event.questionNumber,
        totalQuestions: event.totalQuestions,
        revealMode: event.revealMode,
        revealStyle: event.revealStyle,
        revealDurationMs: event.revealDurationMs,
        revealStepPercent: event.revealStepPercent,
        ...(event.revealStartEpochMs !== undefined
          ? { revealStartEpochMs: event.revealStartEpochMs }
          : {}),
      },
      pictureRevealPercent: 0,
      currentQuestion: null,
      currentQuestionPhase: "buzzInPhase",
      phaseDeadlineEpochMs: null,
      buzzerQueue: [],
      roundCompleted: false,
    });
  },

  setPictureRevealPercent: (percent, revealStartEpochMs): void => {
    set((state) => {
      // undefined: "moderator" mode, where there is no clock to anchor.
      if (revealStartEpochMs === undefined || state.pictureQuestion === null) {
        return { pictureRevealPercent: percent };
      }

      const nextPictureQuestion = { ...state.pictureQuestion };

      // null: the timer is paused while someone answers.
      if (revealStartEpochMs === null) {
        delete nextPictureQuestion.revealStartEpochMs;
      } else {
        nextPictureQuestion.revealStartEpochMs = revealStartEpochMs;
      }

      return { pictureRevealPercent: percent, pictureQuestion: nextPictureQuestion };
    });
  },

  setRejectedPlayerIds: (playerIds): void => {
    set({ rejectedPlayerIds: playerIds });
  },

  setRevealedAnswer: (answer): void => {
    set({ revealedAnswer: answer });
  },

  setOwnAbcdAnswer: (questionId, optionIndex): void => {
    set({ ownAbcdAnswer: { questionId, optionIndex } });
  },

  setModeratorAbcdAnswers: (answers): void => {
    set({ moderatorAbcdAnswers: answers });
  },

  setModeratorAnswer: (questionId, text): void => {
    set({ moderatorAnswer: { questionId, text } });
  },

  setSessionOpensWithFamiliada: (opensWithFamiliada): void => {
    set({ sessionOpensWithFamiliada: opensWithFamiliada });
  },

  setPictureModeConfig: (event): void => {
    set((state) => {
      if (state.pictureQuestion === null) {
        return { pictureRevealPercent: event.revealPercent };
      }

      const nextPictureQuestion = {
        ...state.pictureQuestion,
        revealMode: event.revealMode,
        revealStyle: event.revealStyle,
        revealDurationMs: event.revealDurationMs,
        revealStepPercent: event.revealStepPercent,
      };
      delete nextPictureQuestion.revealStartEpochMs;

      return {
        pictureQuestion:
          event.revealStartEpochMs !== undefined
            ? { ...nextPictureQuestion, revealStartEpochMs: event.revealStartEpochMs }
            : nextPictureQuestion,
        pictureRevealPercent: event.revealPercent,
      };
    });
  },

  setPictureFullscreen: (enabled): void => {
    set({ pictureFullscreen: enabled });
  },

  setMusicQuestionPresented: (event): void => {
    set({
      rejectedPlayerIds: [],
      musicQuestion: {
        roundId: event.roundId,
        questionId: event.questionId,
        audioUrl: event.audioUrl,
        startSeconds: event.startSeconds,
        clipDurationMs: event.clipDurationMs,
        playOn: event.playOn,
        questionNumber: event.questionNumber,
        totalQuestions: event.totalQuestions,
        playbackOffsetMs: event.playbackOffsetMs,
        playbackStartEpochMs: event.playbackStartEpochMs,
      },
      currentQuestion: null,
      pictureQuestion: null,
      currentQuestionPhase: "buzzInPhase",
      phaseDeadlineEpochMs: null,
      buzzerQueue: [],
      roundCompleted: false,
    });
  },

  setMusicPlayback: (event): void => {
    set((state) =>
      state.musicQuestion === null
        ? {}
        : {
            musicQuestion: {
              ...state.musicQuestion,
              playbackOffsetMs: event.playbackOffsetMs,
              playbackStartEpochMs: event.playbackStartEpochMs,
            },
          },
    );
  },

  setCustomQuiz: (quiz): void => {
    set({ customQuiz: quiz, totalRounds: quiz?.rounds.length ?? 1 });
  },

  setRoundChanged: (roundIndex, totalRounds): void => {
    set({ currentRoundIndex: roundIndex, totalRounds, pictureFullscreen: false });
  },

  setScoreboardBroadcastVisible: (visible): void => {
    set({ scoreboardBroadcastVisible: visible });
  },

  setFamiliadaQuestionPresented: (event): void => {
    set({
      rejectedPlayerIds: [],
      familiadaQuestion: {
        roundId: event.roundId,
        questionId: event.questionId,
        prompt: event.prompt,
        answerCount: event.answerCount,
        questionNumber: event.questionNumber,
        totalQuestions: event.totalQuestions,
        revealedAnswers: [],
        strikes: 0,
        controllingPlayerId: null,
        isStealPhase: false,
        controllingTeamId: null,
        currentAnswererPlayerId: null,
        faceoffTeamId: null,
        faceoffLeadingAnswerIndex: null,
        faceoffAttemptedPlayerIds: [],
        stealTeamId: null,
        isOpponentConferring: false,
        isResolved: false,
        stealOutcome: null,
        wrongAnswerCount: 0,
      },
      currentQuestionPhase: "buzzInPhase",
      phaseDeadlineEpochMs: null,
      buzzerQueue: [],
      roundCompleted: false,
      familiadaAnswerKey: null,
    });
  },

  setFamiliadaBoardChanged: (event): void => {
    set((state) => ({
      familiadaQuestion:
        state.familiadaQuestion === null
          ? null
          : {
              ...state.familiadaQuestion,
              revealedAnswers: event.revealedAnswers,
              strikes: event.strikes,
              controllingPlayerId: event.controllingPlayerId,
              isStealPhase: event.isStealPhase,
              controllingTeamId: event.controllingTeamId,
              currentAnswererPlayerId: event.currentAnswererPlayerId,
              faceoffTeamId: event.faceoffTeamId,
              faceoffLeadingAnswerIndex: event.faceoffLeadingAnswerIndex,
              faceoffAttemptedPlayerIds: event.faceoffAttemptedPlayerIds,
              stealTeamId: event.stealTeamId,
              isOpponentConferring: event.isOpponentConferring,
              isResolved: event.isResolved,
              stealOutcome: event.stealOutcome,
              wrongAnswerCount: event.wrongAnswerCount,
            },
    }));
  },

  setFamiliadaAnswerKeyRevealed: (answers): void => {
    set({ familiadaAnswerKey: answers });
  },

  setModeratorSecret: (moderatorSecret): void => {
    set({ moderatorSecret });
  },

  setTestSession: (isTestSession): void => {
    set({ isTestSession });
  },

  hydrateFromRejoin: (result): void => {
    syncServerClock(result.serverNowEpochMs);
    const identity: StoredSessionIdentity = {
      sessionCode: result.lobby.sessionCode,
      playerId: result.playerId,
      displayName: result.displayName,
      role: result.role,
    };
    saveSessionIdentity(identity);

    set({
      sessionCode: result.lobby.sessionCode,
      sessionStatus: result.lobby.status,
      localIdentity: {
        playerId: result.playerId,
        displayName: result.displayName,
        role: result.role,
      },
      players: result.lobby.players,
      teams: result.lobby.teams,
      activeTheme: result.theme,
      timerSettings: result.timerSettings,
      currentQuestion:
        result.currentQuestion === null
          ? null
          : {
              roundId: result.currentQuestion.roundId,
              questionId: result.currentQuestion.questionId,
              prompt: result.currentQuestion.prompt,
              ...(result.currentQuestion.mediaUrl !== undefined
                ? { mediaUrl: result.currentQuestion.mediaUrl }
                : {}),
              options: result.currentQuestion.options,
              questionNumber: result.currentQuestion.questionNumber,
              totalQuestions: result.currentQuestion.totalQuestions,
            },
      pictureQuestion:
        result.currentPictureQuestion === null
          ? null
          : {
              roundId: result.currentPictureQuestion.roundId,
              questionId: result.currentPictureQuestion.questionId,
              imageUrl: result.currentPictureQuestion.imageUrl,
              questionNumber: result.currentPictureQuestion.questionNumber,
              totalQuestions: result.currentPictureQuestion.totalQuestions,
              revealMode: result.currentPictureQuestion.revealMode,
              revealStyle: result.currentPictureQuestion.revealStyle,
              revealDurationMs: result.currentPictureQuestion.revealDurationMs,
              revealStepPercent: result.currentPictureQuestion.revealStepPercent,
              ...(result.currentPictureQuestion.revealStartEpochMs !== undefined
                ? { revealStartEpochMs: result.currentPictureQuestion.revealStartEpochMs }
                : {}),
            },
      familiadaQuestion:
        result.currentFamiliadaQuestion === null
          ? null
          : {
              roundId: result.currentFamiliadaQuestion.roundId,
              questionId: result.currentFamiliadaQuestion.questionId,
              prompt: result.currentFamiliadaQuestion.prompt,
              answerCount: result.currentFamiliadaQuestion.answerCount,
              questionNumber: result.currentFamiliadaQuestion.questionNumber,
              totalQuestions: result.currentFamiliadaQuestion.totalQuestions,
              revealedAnswers: result.currentFamiliadaQuestion.revealedAnswers,
              strikes: result.currentFamiliadaQuestion.strikes,
              controllingPlayerId: result.currentFamiliadaQuestion.controllingPlayerId,
              isStealPhase: result.currentFamiliadaQuestion.isStealPhase,
              controllingTeamId: result.currentFamiliadaQuestion.controllingTeamId,
              currentAnswererPlayerId: result.currentFamiliadaQuestion.currentAnswererPlayerId,
              faceoffTeamId: result.currentFamiliadaQuestion.faceoffTeamId,
              faceoffLeadingAnswerIndex: result.currentFamiliadaQuestion.faceoffLeadingAnswerIndex,
              faceoffAttemptedPlayerIds: result.currentFamiliadaQuestion.faceoffAttemptedPlayerIds,
              stealTeamId: result.currentFamiliadaQuestion.stealTeamId,
              isOpponentConferring: result.currentFamiliadaQuestion.isOpponentConferring,
              isResolved: result.currentFamiliadaQuestion.isResolved,
              stealOutcome: result.currentFamiliadaQuestion.stealOutcome,
              wrongAnswerCount: result.currentFamiliadaQuestion.wrongAnswerCount,
            },
      familiadaAnswerKey: result.currentFamiliadaQuestion?.moderatorAnswerKey ?? null,
      musicQuestion:
        result.currentMusicQuestion === null
          ? null
          : {
              roundId: result.currentMusicQuestion.roundId,
              questionId: result.currentMusicQuestion.questionId,
              audioUrl: result.currentMusicQuestion.audioUrl,
              startSeconds: result.currentMusicQuestion.startSeconds,
              clipDurationMs: result.currentMusicQuestion.clipDurationMs,
              playOn: result.currentMusicQuestion.playOn,
              questionNumber: result.currentMusicQuestion.questionNumber,
              totalQuestions: result.currentMusicQuestion.totalQuestions,
              playbackOffsetMs: result.currentMusicQuestion.playbackOffsetMs,
              playbackStartEpochMs: result.currentMusicQuestion.playbackStartEpochMs,
            },
      pictureRevealPercent: result.currentPictureQuestion?.revealPercent ?? 0,
      currentQuestionPhase:
        result.currentQuestion?.phase ??
        result.currentPictureQuestion?.phase ??
        result.currentFamiliadaQuestion?.phase ??
        result.currentMusicQuestion?.phase ??
        null,
      phaseDeadlineEpochMs:
        result.currentQuestion?.phaseDeadlineEpochMs ??
        result.currentPictureQuestion?.phaseDeadlineEpochMs ??
        result.currentFamiliadaQuestion?.phaseDeadlineEpochMs ??
        null,
      buzzerQueue:
        result.currentQuestion?.buzzerQueue ??
        result.currentPictureQuestion?.buzzerQueue ??
        result.currentFamiliadaQuestion?.buzzerQueue ??
        result.currentMusicQuestion?.buzzerQueue ??
        [],
      currentGameModeId: rejoinedGameModeId(result),
      playerScores: result.playerScores,
      teamScores: result.teamScores,
      roundCompleted: result.roundCompleted,
      pictureFullscreen: result.currentPictureQuestion?.fullscreen ?? false,
      currentRoundIndex: result.currentRoundIndex,
      totalRounds: result.totalRounds,
      scoreboardBroadcastVisible: result.scoreboardVisible,
      moderatorCountdown: result.moderatorCountdown,
      wasKicked: false,
      moderatorSecret: result.moderatorSecret,
      rejectedPlayerIds: result.rejectedPlayerIds,
      ...rejoinedAnswers(result),
    });
  },
}));

export interface RevealedAnswer {
  readonly questionId: string;
  readonly answerText: string;
  readonly correctOptionIndex: number | null;
}

export interface ModeratorAbcdAnswers {
  readonly questionId: string;
  readonly answers: ReadonlyArray<AbcdAnswerEntry>;
  readonly playerCount: number;
  readonly allAnswered: boolean;
}

/** The answer-related state a rejoining client picks back up, all tied to the question on screen. */
function rejoinedAnswers(result: RejoinSessionResult): {
  moderatorAnswer: { questionId: string; text: string } | null;
  revealedAnswer: RevealedAnswer | null;
  ownAbcdAnswer: { questionId: string; optionIndex: number } | null;
  moderatorAbcdAnswers: ModeratorAbcdAnswers | null;
} {
  const questionId =
    result.currentQuestion?.questionId ??
    result.currentPictureQuestion?.questionId ??
    result.currentMusicQuestion?.questionId;

  if (questionId === undefined) {
    return {
      moderatorAnswer: null,
      revealedAnswer: null,
      ownAbcdAnswer: null,
      moderatorAbcdAnswers: null,
    };
  }

  return {
    moderatorAnswer:
      result.moderatorAnswerText !== null ? { questionId, text: result.moderatorAnswerText } : null,
    revealedAnswer: result.revealedAnswer,
    ownAbcdAnswer:
      result.ownAbcdAnswerIndex !== null
        ? { questionId, optionIndex: result.ownAbcdAnswerIndex }
        : null,
    moderatorAbcdAnswers:
      result.moderatorAbcdAnswers !== null ? { questionId, ...result.moderatorAbcdAnswers } : null,
  };
}

/** Which game mode a rejoining client lands in, read off which of the mode-specific questions came back. */
function rejoinedGameModeId(result: RejoinSessionResult): string {
  if (result.currentPictureQuestion !== null) {
    return GUESS_THE_PICTURE_GAME_MODE_ID;
  }
  if (result.currentFamiliadaQuestion !== null) {
    return FAMILIADA_GAME_MODE_ID;
  }
  if (result.currentMusicQuestion !== null) {
    return GUESS_THE_MUSIC_GAME_MODE_ID;
  }
  return CLASSIC_QUIZ_GAME_MODE_ID;
}
