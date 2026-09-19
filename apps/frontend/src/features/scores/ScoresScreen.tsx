import { motion } from "framer-motion";
import { useGameSessionStore } from "../../shared/stores/game-session-store.js";
import { useRealtimeSocket } from "../../shared/realtime/realtime-socket-context.js";
import { setScoreboardVisible } from "../../shared/realtime/realtime-client.js";
import { PrimaryButton } from "../../shared/ui/PrimaryButton.js";
import { Scoreboard } from "../../shared/ui/Scoreboard.js";
import { useTranslation } from "../../i18n/i18n-context.js";

/**
 * The "Scores" nav tab (docs/18-frontend-component-architecture.md §1's
 * per-screen-component pattern) — lets anyone check the current standings
 * whenever they want, not just when a question closes and Scoreboard
 * happens to be rendered inline. The moderator additionally gets a toggle
 * to put the same scores up on every player's screen at once
 * (moderator.setScoreboardVisible), independent of whatever game mode or
 * phase is in progress — ScoreboardOverlay.tsx is what applies that on the
 * receiving end.
 */
export function ScoresScreen(): JSX.Element {
  const players = useGameSessionStore((state) => state.players);
  const teams = useGameSessionStore((state) => state.teams);
  const playerScores = useGameSessionStore((state) => state.playerScores);
  const teamScores = useGameSessionStore((state) => state.teamScores);
  const isModerator = useGameSessionStore((state) => state.localIdentity?.role === "moderator");
  const isBroadcastVisible = useGameSessionStore((state) => state.scoreboardBroadcastVisible);
  const socket = useRealtimeSocket();
  const { t } = useTranslation();

  async function handleToggleBroadcast(): Promise<void> {
    if (socket === null) {
      return;
    }
    await setScoreboardVisible(socket, { visible: !isBroadcastVisible });
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="surface"
      style={{
        maxWidth: "28rem",
        margin: "3rem auto",
        padding: "1.5rem",
        display: "grid",
        gap: "1.25rem",
      }}
    >
      {isModerator && (
        <PrimaryButton onClick={() => void handleToggleBroadcast()}>
          {t(isBroadcastVisible ? "scoresScreen.hideFromEveryone" : "scoresScreen.showToEveryone")}
        </PrimaryButton>
      )}

      <Scoreboard
        players={players}
        teams={teams}
        playerScores={playerScores}
        teamScores={teamScores}
      />
    </motion.div>
  );
}
