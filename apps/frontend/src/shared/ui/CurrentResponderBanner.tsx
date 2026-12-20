import { AnimatePresence, motion } from "framer-motion";
import type { BuzzerEntry } from "@quiz-game/contracts";
import { getAnimationPreset } from "../../theme/animation-presets.js";
import { useActiveTheme } from "../../theme/theme-provider.js";
import { useTranslation } from "../../i18n/i18n-context.js";

/**
 * Shown to every player and the host alike once someone buzzes in — the
 * "each player should also see who's currently answering" requirement.
 * Reads its entrance/loop animation from the active theme's
 * buzzInAnimationId via the Animation Preset Registry
 * (docs/18-frontend-component-architecture.md §2 pattern, applied to
 * animations instead of game modes) rather than hard-coding one.
 */
export function CurrentResponderBanner({
  buzzerQueue,
  responder,
}: {
  readonly buzzerQueue: ReadonlyArray<BuzzerEntry>;
  /**
   * Who is answering, when that is not simply first in the buzz queue —
   * in Familiada the question passes between the teams after the buzz.
   */
  readonly responder?: { readonly playerId: string; readonly playerDisplayName: string };
}): JSX.Element | null {
  const theme = useActiveTheme();
  const { t } = useTranslation();
  const currentResponder = responder ?? buzzerQueue[0];

  return (
    <AnimatePresence>
      {currentResponder !== undefined && (
        <motion.div
          key={currentResponder.playerId}
          variants={getAnimationPreset(theme.buzzInAnimationId).variants}
          initial="initial"
          animate="animate"
          exit="exit"
          style={{
            padding: "0.6rem 1.2rem",
            borderRadius: "999px",
            border: "1px solid var(--theme-accent)",
            background: "var(--theme-surface)",
            color: "var(--theme-accent)",
            fontFamily: "var(--theme-font-mono)",
            fontSize: "0.85rem",
            textAlign: "center",
            width: "fit-content",
            margin: "0 auto",
          }}
        >
          {t("game.isAnswering", { name: currentResponder.playerDisplayName })}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
