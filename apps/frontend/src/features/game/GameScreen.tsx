import { getGameModeView } from "./game-mode-view-registry.js";
import { useGameSessionStore } from "../../shared/stores/game-session-store.js";
import "./modes/index.js";

const CLASSIC_QUIZ_MODE_ID = "classic-quiz";

/**
 * Renders whichever GameModeView is registered for the active mode
 * (docs/18-frontend-component-architecture.md §2), choosing PlayerView vs
 * HostView from the real role assigned during the lobby
 * (docs/09-moderator-authorization.md) — the server enforces the actual
 * moderator-only actions regardless of which view renders here.
 */
export function GameScreen(): JSX.Element {
  const role = useGameSessionStore((state) => state.localIdentity?.role);
  const gameModeId =
    useGameSessionStore((state) => state.currentGameModeId) ?? CLASSIC_QUIZ_MODE_ID;
  const view = getGameModeView(gameModeId);
  const ActiveView = role === "moderator" ? view.HostView : view.PlayerView;

  return <ActiveView />;
}
