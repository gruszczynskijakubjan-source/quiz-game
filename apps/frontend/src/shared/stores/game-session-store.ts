import { create } from "zustand";
import type { BuzzerEntry, QuestionPhase } from "@quiz-game/contracts";

/**
 * The Game Session Store from docs/18-frontend-component-architecture.md §1.
 * Mutated only by the Realtime Client Adapter applying GameEvents — no
 * component writes to it directly, matching docs/adr/0004's request/
 * response-vs-event-stream split.
 */

export interface LocalPlayer {
  readonly playerId: string;
  readonly displayName: string;
  readonly teamId: string | null;
}

export interface Team {
  readonly teamId: string;
  readonly teamName: string;
}

export interface TeamScore {
  readonly teamId: string;
  readonly systemPoints: number;
  readonly manualPoints: number;
}

interface GameSessionState {
  readonly sessionCode: string | null;
  readonly localPlayer: LocalPlayer | null;
  readonly players: ReadonlyArray<LocalPlayer>;
  readonly teams: ReadonlyArray<Team>;
  readonly currentGameModeId: string | null;
  readonly currentQuestionPhase: QuestionPhase | null;
  readonly buzzerQueue: ReadonlyArray<BuzzerEntry>;
  readonly teamScores: ReadonlyArray<TeamScore>;

  joinSession: (sessionCode: string, localPlayer: LocalPlayer, teams: ReadonlyArray<Team>) => void;
  leaveSession: () => void;
  setQuestionPhase: (phase: QuestionPhase) => void;
  setBuzzerQueue: (entries: ReadonlyArray<BuzzerEntry>) => void;
  setTeamScore: (score: TeamScore) => void;
  setActiveGameMode: (gameModeId: string) => void;
}

export const useGameSessionStore = create<GameSessionState>((set) => ({
  sessionCode: null,
  localPlayer: null,
  players: [],
  teams: [],
  currentGameModeId: null,
  currentQuestionPhase: null,
  buzzerQueue: [],
  teamScores: [],

  joinSession: (sessionCode, localPlayer, teams): void => {
    set({ sessionCode, localPlayer, players: [localPlayer], teams });
  },

  leaveSession: (): void => {
    set({
      sessionCode: null,
      localPlayer: null,
      players: [],
      teams: [],
      currentGameModeId: null,
      currentQuestionPhase: null,
      buzzerQueue: [],
      teamScores: [],
    });
  },

  setQuestionPhase: (phase): void => {
    set({ currentQuestionPhase: phase });
  },

  setBuzzerQueue: (entries): void => {
    set({ buzzerQueue: entries });
  },

  setTeamScore: (score): void => {
    set((state) => ({
      teamScores: [...state.teamScores.filter((existing) => existing.teamId !== score.teamId), score],
    }));
  },

  setActiveGameMode: (gameModeId): void => {
    set({ currentGameModeId: gameModeId, currentQuestionPhase: "presenting", buzzerQueue: [] });
  },
}));
