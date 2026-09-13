import { motion } from "framer-motion";
import { BuzzerButton } from "../../../../shared/ui/BuzzerButton.js";
import { useGameSessionStore } from "../../../../shared/stores/game-session-store.js";
import { useRealtimeSocket } from "../../../../shared/realtime/realtime-socket-context.js";
import { sendBuzz } from "../../../../shared/realtime/realtime-client.js";
import type { GameModeViewProps } from "../../game-mode-view-registry.js";

/**
 * Player-side UI for the "classic-quiz" mode (docs/04-game-modes-catalog.md
 * entry 1) — the buzz-in phase from docs/00-assumptions.md §3.4.
 */
export function ClassicQuizPlayerView({ prompt }: GameModeViewProps): JSX.Element {
  const phase = useGameSessionStore((state) => state.currentQuestionPhase);
  const localPlayerId = useGameSessionStore((state) => state.localIdentity?.playerId);
  const buzzerQueue = useGameSessionStore((state) => state.buzzerQueue);
  const socket = useRealtimeSocket();

  const hasLocalPlayerBuzzed = buzzerQueue.some((entry) => entry.playerId === localPlayerId);
  const canBuzz = phase === "buzzInPhase" && !hasLocalPlayerBuzzed && socket !== null;

  function handleBuzz(): void {
    if (socket !== null) {
      sendBuzz(socket);
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      style={{ display: "grid", gap: "2rem", justifyItems: "center", padding: "2rem" }}
    >
      <p className="text-display" style={{ fontSize: "1.3rem", textAlign: "center", margin: 0 }}>
        {prompt}
      </p>
      <BuzzerButton
        label={hasLocalPlayerBuzzed ? "Buzzed in" : "Buzz in"}
        disabled={!canBuzz}
        onBuzz={handleBuzz}
      />
    </motion.div>
  );
}
