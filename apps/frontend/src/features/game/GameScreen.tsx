import { useState } from "react";
import { getGameModeView } from "./game-mode-view-registry.js";
import { PrimaryButton } from "../../shared/ui/PrimaryButton.js";
import "./modes/index.js";

const DEMO_QUESTION = {
  roundId: "round-1",
  questionId: "question-1",
  prompt: 'Which element has the chemical symbol "Fe"?',
};

/**
 * Renders whichever GameModeView is registered for the active mode, per
 * docs/18-frontend-component-architecture.md §2. The player/host toggle
 * here stands in for the real moderator-vs-player distinction
 * (docs/09-moderator-authorization.md), which is a server-side check once
 * a real session/role is wired up — this scaffold just previews both.
 */
export function GameScreen(): JSX.Element {
  const [viewAs, setViewAs] = useState<"player" | "host">("player");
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
