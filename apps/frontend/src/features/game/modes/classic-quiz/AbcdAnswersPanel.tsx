import { motion } from "framer-motion";
import { useGameSessionStore } from "../../../../shared/stores/game-session-store.js";
import { useTranslation } from "../../../../i18n/i18n-context.js";

const OPTION_LETTERS = ["A", "B", "C", "D"];

/**
 * The moderator's live view of the ABCD answers: every option with the
 * players who picked it, the right one marked, how many have answered so
 * far, and a clear signal once everyone has — so the question can be
 * closed without waiting out the timer. Only the moderator ever gets the
 * picks; players would copy them.
 */
export function AbcdAnswersPanel({
  questionId,
  options,
}: {
  readonly questionId: string;
  readonly options: ReadonlyArray<string>;
}): JSX.Element {
  const summary = useGameSessionStore((state) => state.moderatorAbcdAnswers);
  const moderatorAnswer = useGameSessionStore((state) => state.moderatorAnswer);
  const teams = useGameSessionStore((state) => state.teams);
  const players = useGameSessionStore((state) => state.players);
  const { t } = useTranslation();

  const current = summary?.questionId === questionId ? summary : null;
  const answers = current?.answers ?? [];
  // Before the first pick arrives, count the players in the room ourselves.
  const playerCount =
    current?.playerCount ??
    players.filter((player) => player.role === "player" && player.connectionState === "connected")
      .length;
  const correctText = moderatorAnswer?.questionId === questionId ? moderatorAnswer.text : null;
  const teamName = (teamId: string | null): string | null =>
    teams.find((team) => team.teamId === teamId)?.teamName ?? null;

  return (
    <div style={{ display: "grid", gap: "0.6rem" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
        <span className="text-mono" style={{ fontSize: "0.75rem", opacity: 0.8 }}>
          {t("abcdPanel.title")}
        </span>
        <span className="text-mono" style={{ fontSize: "0.8rem" }}>
          {t("abcdPanel.answeredCount", {
            answered: String(answers.length),
            total: String(playerCount),
          })}
        </span>
      </div>

      {current?.allAnswered === true && (
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          role="status"
          style={{
            padding: "0.6rem 0.9rem",
            borderRadius: "10px",
            background: "color-mix(in srgb, var(--theme-accent) 22%, transparent)",
            border: "1px solid var(--theme-accent)",
            fontWeight: 600,
            textAlign: "center",
          }}
        >
          {t("abcdPanel.allAnswered")}
        </motion.div>
      )}

      {options.map((option, index) => {
        const pickedBy = answers.filter((answer) => answer.selectedOptionIndex === index);
        const isCorrect = option === correctText;

        return (
          <div
            key={option}
            style={{
              display: "grid",
              gap: "0.35rem",
              padding: "0.55rem 0.8rem",
              borderRadius: "8px",
              border: `1px solid ${isCorrect ? "var(--theme-accent)" : "var(--theme-ink-muted)"}`,
              background: isCorrect
                ? "color-mix(in srgb, var(--theme-accent) 12%, transparent)"
                : "transparent",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", gap: "0.5rem" }}>
              <span>
                <strong>{OPTION_LETTERS[index]}</strong> {option} {isCorrect ? "✓" : ""}
              </span>
              <span className="text-mono" style={{ fontSize: "0.8rem" }}>
                {pickedBy.length}
              </span>
            </div>
            {pickedBy.length > 0 && (
              <div style={{ display: "flex", flexWrap: "wrap", gap: "0.3rem" }}>
                {pickedBy.map((answer) => {
                  const team = teamName(answer.teamId);
                  return (
                    <span
                      key={answer.playerId}
                      style={{
                        fontSize: "0.78rem",
                        padding: "0.15rem 0.5rem",
                        borderRadius: "999px",
                        background: "var(--theme-surface)",
                        border: "1px solid var(--theme-ink-muted)",
                      }}
                    >
                      {answer.playerDisplayName}
                      {team !== null ? ` · ${team}` : ""}
                    </span>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
