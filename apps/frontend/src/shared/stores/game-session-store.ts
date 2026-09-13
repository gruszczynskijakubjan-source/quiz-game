import { create } from "zustand";
import type {
  BuzzerEntry,
  LobbyPlayer,
  LobbyState,
  LobbyTeam,
  PlayerRole,
  QuestionPhase,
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

interface GameSessionState {
  readonly sessionCode: string | null;
  readonly sessionStatus: SessionStatus | null;
  readonly localIdentity: LocalIdentity | null;
  readonly players: ReadonlyArray<LobbyPlayer>;
  readonly teams: ReadonlyArray<LobbyTeam>;
  readonly currentGameModeId: string | null;
  readonly currentQuestionPhase: QuestionPhase | null;
  readonly buzzerQueue: ReadonlyArray<BuzzerEntry>;
  readonly teamScores: ReadonlyArray<TeamScore>;

  setLocalIdentity: (sessionCode: string, identity: LocalIdentity) => void;
  applyLobbyState: (lobby: LobbyState) => void;
  setSessionStatus: (status: SessionStatus) => void;
  leaveSession: () => void;
  setQuestionPhase: (phase: QuestionPhase) => void;
  setBuzzerQueue: (entries: ReadonlyArray<BuzzerEntry>) => void;
  setTeamScore: (score: TeamScore) => void;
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
  buzzerQueue: [],
  teamScores: [],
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

  setActiveGameMode: (gameModeId): void => {
    set({ currentGameModeId: gameModeId, currentQuestionPhase: "presenting", buzzerQueue: [] });
  },
}));
