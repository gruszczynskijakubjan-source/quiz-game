import { motion } from "framer-motion";
import { MAX_FAMILIADA_STRIKES } from "@quiz-game/contracts";
import type { FamiliadaQuestion } from "../../../../shared/stores/game-session-store.js";

const BOARD_GAP_REM = 0.5;
const SLOT_MIN_HEIGHT_REM = 3;
const UNCHECKED_STRIKE_OPACITY = 0.35;

/**
 * The Family Feud board — one row per answer slot, hidden ("?") until
 * revealed, plus the strike indicator (docs/04-game-modes-catalog.md's
 * familiada entry). Shared between FamiliadaHostView and
 * FamiliadaPlayerView so the board always reads identically for everyone
 * watching, the same way PictureReveal is shared across guess-the-picture's
 * two views.
 */
export function FamiliadaBoard({
  question,
}: {
  readonly question: FamiliadaQuestion;
}): JSX.Element {
  const revealedByIndex = new Map(question.revealedAnswers.map((slot) => [slot.index, slot]));

  return (
    <div style={{ display: "grid", gap: "1rem", width: "100%", maxWidth: "28rem" }}>
      <div style={{ display: "grid", gap: `${BOARD_GAP_REM}rem` }}>
        {Array.from({ length: question.answerCount }, (_unused, index) => {
          const revealed = revealedByIndex.get(index);

          return (
            <motion.div
              key={index}
              animate={{
                backgroundColor:
                  revealed !== undefined ? "var(--theme-surface)" : "var(--theme-background)",
              }}
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                minHeight: `${SLOT_MIN_HEIGHT_REM}rem`,
                padding: "0 1rem",
                borderRadius: "8px",
                border: "1px solid var(--theme-ink-muted)",
                fontFamily: "var(--theme-font-display)",
              }}
            >
              <span>{revealed !== undefined ? revealed.text : "?"}</span>
              {revealed !== undefined && (
                <span className="text-mono" style={{ opacity: 0.8 }}>
                  {revealed.points}
                </span>
              )}
            </motion.div>
          );
        })}
      </div>

      <FamiliadaStrikes strikes={question.strikes} />
    </div>
  );
}

function FamiliadaStrikes({ strikes }: { readonly strikes: number }): JSX.Element {
  return (
    <div style={{ display: "flex", gap: "0.5rem", justifyContent: "center" }}>
      {Array.from({ length: MAX_FAMILIADA_STRIKES }, (_unused, index) => (
        <span
          key={index}
          className="text-display"
          style={{
            fontSize: "1.5rem",
            color: index < strikes ? "var(--theme-accent)" : "var(--theme-ink-muted)",
            opacity: index < strikes ? 1 : UNCHECKED_STRIKE_OPACITY,
          }}
        >
          ✕
        </span>
      ))}
    </div>
  );
}
