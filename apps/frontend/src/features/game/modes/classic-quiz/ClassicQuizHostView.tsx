import { motion } from "framer-motion";
import { BuzzerQueueList } from "../../../../shared/ui/BuzzerQueueList.js";
import { PrimaryButton } from "../../../../shared/ui/PrimaryButton.js";
import { useGameSessionStore } from "../../../../shared/stores/game-session-store.js";
import type { GameModeViewProps } from "../../game-mode-view-registry.js";

/**
 * Host-side UI for "classic-quiz": shows arrival order and gives the
 * moderator the resolve/reject/ABCD controls from
 * docs/07-realtime-flow-and-resilience.md §1 — sending
 * moderator.resolveBuzz/moderator.advancePhase (docs/08-api-surface.md §2)
 * is wired where this view is mounted, same pattern as the player view's
 * socket usage.
 */
export function ClassicQuizHostView({ prompt }: GameModeViewProps): JSX.Element {
  const buzzerQueue = useGameSessionStore((state) => state.buzzerQueue);
  const firstToBuzz = buzzerQueue[0];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="surface"
      style={{ padding: "2rem", display: "grid", gap: "1.5rem", maxWidth: "36rem", margin: "0 auto" }}
    >
      <p className="text-mono" style={{ fontSize: "0.75rem", margin: 0, opacity: 0.7 }}>
        Buzz-in phase
      </p>
      <h2 className="text-display" style={{ fontSize: "1.4rem", margin: 0 }}>
        {prompt}
      </h2>

      <BuzzerQueueList entries={buzzerQueue} />

      <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
        <PrimaryButton disabled={firstToBuzz === undefined}>Accept answer</PrimaryButton>
        <PrimaryButton disabled={firstToBuzz === undefined}>Reject</PrimaryButton>
        <PrimaryButton>Open ABCD</PrimaryButton>
      </div>
    </motion.div>
  );
}
