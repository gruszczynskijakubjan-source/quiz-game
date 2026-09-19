import { motion } from "framer-motion";
import { useGameSessionStore } from "../stores/game-session-store.js";
import { Scoreboard } from "./Scoreboard.js";

const OVERLAY_Z_INDEX = 60;

/**
 * The player-side effect of a moderator's "show scores to everyone" toggle
 * (moderator.setScoreboardVisible) — a fixed, full-viewport backdrop with
 * the current Scoreboard, shown on top of whatever screen/mode a client is
 * currently on. Mounted once at the app root (App.tsx) rather than per-mode
 * the way FullscreenPictureOverlay is, since this one isn't guess-the-picture
 * specific — it should interrupt any screen the moderator broadcasts it
 * from, including the lobby or the creator.
 */
export function ScoreboardOverlay(): JSX.Element | null {
  const isVisible = useGameSessionStore((state) => state.scoreboardBroadcastVisible);
  const isModerator = useGameSessionStore((state) => state.localIdentity?.role === "moderator");
  const players = useGameSessionStore((state) => state.players);
  const teams = useGameSessionStore((state) => state.teams);
  const playerScores = useGameSessionStore((state) => state.playerScores);
  const teamScores = useGameSessionStore((state) => state.teamScores);

  // The moderator is the one broadcasting it — they need their own controls
  // to stay usable, so only the players it was shown to see the overlay.
  if (!isVisible || isModerator) {
    return null;
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: OVERLAY_Z_INDEX,
        background: "var(--theme-background)",
        display: "grid",
        placeItems: "center",
        overflow: "auto",
        padding: "1.5rem",
      }}
    >
      <div className="surface" style={{ width: "100%", maxWidth: "28rem", padding: "1.5rem" }}>
        <Scoreboard
          players={players}
          teams={teams}
          playerScores={playerScores}
          teamScores={teamScores}
        />
      </div>
    </motion.div>
  );
}
