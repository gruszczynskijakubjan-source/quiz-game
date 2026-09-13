import { create } from "zustand";
import type {
  BuzzerEntry,
  LobbyPlayer,
  LobbyState,
  LobbyTeam,
  PlayerRole,
  QuestionPhase,
  QuestionPresentedEvent,
  SessionStatus,
} from "@quiz-game/contracts";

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
  readonly options: ReadonlyArray<string>;
  readonly questionNumber: number;
  readonly totalQuestions: number;
}

interface GameSessionState {
  readonly sessionCode: string | null;
  readonly sessionStatus: SessionStatus | null;
  readonly localIdentity: LocalIdentity | null;
  readonly players: ReadonlyArray<LobbyPlayer>;
  readonly teams: ReadonlyArray<LobbyTeam>;
  readonly currentGameModeId: string | null;
  readonly currentQuestionPhase: QuestionPhase | null;
  readonly currentQuestion: PresentedQuestion | null;
  readonly buzzerQueue: ReadonlyArray<BuzzerEntry>;
  readonly teamScores: ReadonlyArray<TeamScore>;
  readonly playerScores: ReadonlyArray<PlayerScore>;
  readonly roundCompleted: boolean;

  setLocalIdentity: (sessionCode: string, identity: LocalIdentity) => void;
  applyLobbyState: (lobby: LobbyState) => void;
  setSessionStatus: (status: SessionStatus) => void;
  leaveSession: () => void;
  setQuestionPhase: (phase: QuestionPhase) => void;
  setQuestionPresented: (event: QuestionPresentedEvent) => void;
  setBuzzerQueue: (entries: ReadonlyArray<BuzzerEntry>) => void;
  setTeamScore: (score: TeamScore) => void;
  setPlayerScore: (score: PlayerScore) => void;
  setRoundCompleted: () => void;
  setActiveGameMode: (gameModeId: string) => void;
}

const INITIAL_STATE = {
  sessionCode: null,
  sessionStatus: null,
  localIdentity: null,
  players: [],
  teams: [],
  currentGameModeId: null,
  currentQuestionPhase: null,
  currentQuestion: null,
  buzzerQueue: [],
  teamScores: [],
  playerScores: [],
  roundCompleted: false,
} as const;

export const useGameSessionStore = create<GameSessionState>((set) => ({
  ...INITIAL_STATE,

  setLocalIdentity: (sessionCode, identity): void => {
    set({ sessionCode, localIdentity: identity });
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
  },

  setQuestionPhase: (phase): void => {
    set({ currentQuestionPhase: phase });
  },

  setQuestionPresented: (event): void => {
    set({
      currentQuestion: {
        roundId: event.roundId,
        questionId: event.questionId,
        prompt: event.prompt,
        options: event.options,
        questionNumber: event.questionNumber,
        totalQuestions: event.totalQuestions,
      },
      currentQuestionPhase: "buzzInPhase",
      buzzerQueue: [],
      roundCompleted: false,
    });
  },

  setBuzzerQueue: (entries): void => {
    set({ buzzerQueue: entries });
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
}));
