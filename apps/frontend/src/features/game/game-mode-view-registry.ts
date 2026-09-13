import type { ComponentType } from "react";

/**
 * The frontend mirror of the backend's Game Mode Registry
 * (docs/04-game-modes-catalog.md §4), described in
 * docs/18-frontend-component-architecture.md §2: a new mode registers one
 * PlayerView/HostView pair here and is never referenced from a growing
 * switch statement anywhere else in the frontend.
 */

/**
 * Deliberately empty: a mode's view reads the active question, phase, and
 * buzzer queue straight from the Game Session Store (the single source of
 * truth per docs/18-frontend-component-architecture.md §1), the same way
 * the Realtime Client Adapter populates it — not via props threaded down
 * from GameScreen.
 */
export type GameModeViewProps = Record<string, never>;

export interface GameModeView {
  readonly gameModeId: string;
  readonly PlayerView: ComponentType<GameModeViewProps>;
  readonly HostView: ComponentType<GameModeViewProps>;
}

export class UnregisteredGameModeViewError extends Error {
  public constructor(gameModeId: string) {
    super(`No Game Mode View registered for mode "${gameModeId}".`);
  }
}

const registry = new Map<string, GameModeView>();

export function registerGameModeView(view: GameModeView): void {
  registry.set(view.gameModeId, view);
}

export function getGameModeView(gameModeId: string): GameModeView {
  const view = registry.get(gameModeId);

  if (view === undefined) {
    throw new UnregisteredGameModeViewError(gameModeId);
  }

  return view;
}
