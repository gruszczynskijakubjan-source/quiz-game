import { useState } from "react";
import { getGameModeView } from "./game-mode-view-registry.js";
import { PrimaryButton } from "../../shared/ui/PrimaryButton.js";
import { useGameSessionStore } from "../../shared/stores/game-session-store.js";
import "./modes/index.js";

const DEMO_QUESTION = {
  roundId: "round-1",
  questionId: "question-1",
  prompt: 'Which element has the chemical symbol "Fe"?',
};

/**
 * Renders whichever GameModeView is registered for the active mode, per
 * docs/18-frontend-component-architecture.md §2. Defaults to the real role
 * from the lobby (docs/09-moderator-authorization.md); the toggle below is
 * a dev convenience for previewing the other view without a second browser
 * tab, not the actual authorization check (which the server enforces).
 */
export function GameScreen(): JSX.Element {
  const role = useGameSessionStore((state) => state.localIdentity?.role);
  const [viewAs, setViewAs] = useState<"player" | "host">(role === "moderator" ? "host" : "player");
  const view = getGameModeView("classic-quiz");
  const ActiveView = viewAs === "player" ? view.PlayerView : view.HostView;

  return (
    <div style={{ display: "grid", gap: "1rem" }}>
      <div style={{ display: "flex", justifyContent: "center", gap: "0.5rem", paddingTop: "1rem" }}>
        <PrimaryButton onClick={() => setViewAs("player")} disabled={viewAs === "player"}>
          Player view
        </PrimaryButton>
        <PrimaryButton onClick={() => setViewAs("host")} disabled={viewAs === "host"}>
          Host view
        </PrimaryButton>
      </div>
      <ActiveView {...DEMO_QUESTION} />
    </div>
  );
}
