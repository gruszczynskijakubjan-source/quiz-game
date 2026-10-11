import { motion } from "framer-motion";
import { useGameSessionStore } from "../stores/game-session-store.js";
import { useTranslation } from "../../i18n/i18n-context.js";

/**
 * The right answer, shown on every screen — players, the moderator and
 * the viewer screen — as soon as the question closes. Checks the
 * question id so it never shows the previous question's answer.
 */
export function RevealedAnswerBanner({
  questionId,
}: {
  readonly questionId: string;
}): JSX.Element | null {
  const revealedAnswer = useGameSessionStore((state) => state.revealedAnswer);
  const { t } = useTranslation();

  if (revealedAnswer === null || revealedAnswer.questionId !== questionId) {
    return null;
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.92 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ type: "spring", stiffness: 260, damping: 20 }}
      role="status"
      style={{
        display: "grid",
        gap: "0.3rem",
        justifyItems: "center",
        padding: "1rem 1.5rem",
        borderRadius: "14px",
        border: "2px solid var(--theme-accent)",
        background: "color-mix(in srgb, var(--theme-accent) 14%, transparent)",
        width: "100%",
        maxWidth: "28rem",
        boxSizing: "border-box",
      }}
    >
      <span className="text-mono" style={{ fontSize: "0.75rem", opacity: 0.8 }}>
        {t("answer.correctAnswer")}
      </span>
      <span
        className="text-display"
        style={{ fontSize: "1.5rem", textAlign: "center", color: "var(--theme-ink)" }}
      >
        {revealedAnswer.answerText}
      </span>
    </motion.div>
  );
}
