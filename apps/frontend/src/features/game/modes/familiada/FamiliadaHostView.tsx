import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { PrimaryButton } from "../../../../shared/ui/PrimaryButton.js";
import { CurrentResponderBanner } from "../../../../shared/ui/CurrentResponderBanner.js";
import { RoundSwitcher } from "../../../../shared/ui/RoundSwitcher.js";
import { LoadQuizControl } from "../../../../shared/ui/LoadQuizControl.js";
import { Scoreboard } from "../../../../shared/ui/Scoreboard.js";
import { ManualScoreAward } from "../../../../shared/ui/ManualScoreAward.js";
import { useGameSessionStore } from "../../../../shared/stores/game-session-store.js";
import { useRealtimeSocket } from "../../../../shared/realtime/realtime-socket-context.js";
import {
  advancePhase,
  familiadaResolveBuzz,
  familiadaReveal,
  familiadaStrike,
  familiadaSteal,
  nextQuestion,
} from "../../../../shared/realtime/realtime-client.js";
import { useTranslation } from "../../../../i18n/i18n-context.js";
import { FamiliadaStage } from "./FamiliadaStage.js";

/**
 * Host-side UI for "familiada": judges the face-off the same way
 * ClassicQuizHostView judges a buzz, then — once a team has control — lets
 * the moderator keep revealing correct guesses or recording strikes
 * without needing another buzz-in, and finally judges the other team's one
 * steal attempt if three strikes open it (docs/04-game-modes-catalog.md).
 */
export function FamiliadaHostView(): JSX.Element {
  const question = useGameSessionStore((state) => state.familiadaQuestion);
  const answerKey = useGameSessionStore((state) => state.familiadaAnswerKey);
  const phase = useGameSessionStore((state) => state.currentQuestionPhase);
  const buzzerQueue = useGameSessionStore((state) => state.buzzerQueue);
  const players = useGameSessionStore((state) => state.players);
  const teams = useGameSessionStore((state) => state.teams);
  const playerScores = useGameSessionStore((state) => state.playerScores);
  const teamScores = useGameSessionStore((state) => state.teamScores);
  const roundCompleted = useGameSessionStore((state) => state.roundCompleted);
  const socket = useRealtimeSocket();
  const { t } = useTranslation();

  const [selectedPlayerId, setSelectedPlayerId] = useState<string | null>(null);
  const [stealPlayerId, setStealPlayerId] = useState<string | null>(null);
  const [isBusy, setIsBusy] = useState(false);

  useEffect(() => {
    setSelectedPlayerId(buzzerQueue[0]?.playerId ?? null);
  }, [question?.questionId, buzzerQueue]);

  useEffect(() => {
    setStealPlayerId(
      players.find((player) => player.playerId !== question?.controllingPlayerId)?.playerId ?? null,
    );
  }, [question?.isStealPhase, question?.controllingPlayerId, players]);

  async function handleFaceoffResolve(answerIndex: number | null): Promise<void> {
    if (socket === null || selectedPlayerId === null) {
      return;
    }
    setIsBusy(true);
    await familiadaResolveBuzz(socket, { playerId: selectedPlayerId, answerIndex });
    setIsBusy(false);
  }

  async function handleReveal(answerIndex: number): Promise<void> {
    if (socket === null) {
      return;
    }
    setIsBusy(true);
    await familiadaReveal(socket, { answerIndex });
    setIsBusy(false);
  }

  async function handleStrike(): Promise<void> {
    if (socket === null) {
      return;
    }
    setIsBusy(true);
    await familiadaStrike(socket);
    setIsBusy(false);
  }

  async function handleSteal(answerIndex: number | null): Promise<void> {
    if (socket === null || stealPlayerId === null) {
      return;
    }
    setIsBusy(true);
    await familiadaSteal(socket, { playerId: stealPlayerId, answerIndex });
    setIsBusy(false);
  }

  async function handleClose(): Promise<void> {
    if (socket === null) {
      return;
    }
    setIsBusy(true);
    await advancePhase(socket, { targetPhase: "closed" });
    setIsBusy(false);
  }

  async function handleNextQuestion(): Promise<void> {
    if (socket === null) {
      return;
    }
    setIsBusy(true);
    await nextQuestion(socket);
    setIsBusy(false);
  }

  if (question === null) {
    return (
      <p className="text-muted" style={{ textAlign: "center", padding: "3rem" }}>
        {t("hostView.presenting")}
      </p>
    );
  }

  const hasControl = question.controllingPlayerId !== null;
  const canResolveFaceoff =
    !hasControl && (phase === "buzzInPhase" || phase === "moderatorResolution");
  const revealedIndices = new Set(question.revealedAnswers.map((slot) => slot.index));
  const hiddenIndices = Array.from(
    { length: question.answerCount },
    (_unused, index) => index,
  ).filter((index) => !revealedIndices.has(index));
  const canControl = hasControl && !question.isStealPhase && phase === "moderatorResolution";
  const canClose = phase === "buzzInPhase" || phase === "moderatorResolution";

  function answerLabelFor(index: number): string {
    const answer = answerKey?.find((slot) => slot.index === index);
    return answer === undefined
      ? `${index + 1}`
      : `${index + 1}. ${answer.text} (${answer.points})`;
  }

  return (
    <FamiliadaStage
      question={question}
      players={players}
      teams={teams}
      playerScores={playerScores}
      teamScores={teamScores}
    >
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="surface"
        style={{ padding: "1.5rem", display: "grid", gap: "1.25rem" }}
      >
        <p className="text-mono" style={{ fontSize: "0.75rem", margin: 0, opacity: 0.7 }}>
          Question {question.questionNumber} / {question.totalQuestions}
        </p>

        <RoundSwitcher />
        <LoadQuizControl />

        <CurrentResponderBanner buzzerQueue={buzzerQueue} />

        {canResolveFaceoff && (
          <div style={{ display: "grid", gap: "0.4rem" }}>
            {buzzerQueue.length === 0 && (
              <p className="text-muted" style={{ fontSize: "0.85rem", margin: 0 }}>
                {t("hostView.nobodyBuzzed")}
              </p>
            )}
            {buzzerQueue.map((entry) => (
              <button
                key={entry.playerId}
                type="button"
                onClick={() => setSelectedPlayerId(entry.playerId)}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  padding: "0.5rem 0.8rem",
                  borderRadius: "8px",
                  border: `1px solid ${selectedPlayerId === entry.playerId ? "var(--theme-accent)" : "var(--theme-ink-muted)"}`,
                  background:
                    selectedPlayerId === entry.playerId ? "var(--theme-surface)" : "transparent",
                  color: "var(--theme-ink)",
                  cursor: "pointer",
                  textAlign: "left",
                }}
              >
                <span>
                  #{entry.arrivalRank} {entry.playerDisplayName}
                </span>
              </button>
            ))}

            {selectedPlayerId !== null && (
              <div style={{ display: "grid", gap: "0.4rem", marginTop: "0.5rem" }}>
                <span className="text-mono" style={{ fontSize: "0.75rem", opacity: 0.7 }}>
                  {t("familiada.whichAnswer")}
                </span>
                <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap" }}>
                  {hiddenIndices.map((index) => (
                    <PrimaryButton
                      key={index}
                      onClick={() => void handleFaceoffResolve(index)}
                      disabled={isBusy}
                    >
                      {answerLabelFor(index)}
                    </PrimaryButton>
                  ))}
                  <button
                    type="button"
                    onClick={() => void handleFaceoffResolve(null)}
                    disabled={isBusy}
                    style={{
                      padding: "0.7rem 1.4rem",
                      borderRadius: "8px",
                      border: "1px solid var(--theme-ink-muted)",
                      background: "transparent",
                      color: "var(--theme-ink)",
                      cursor: "pointer",
                    }}
                  >
                    {t("familiada.wrongGuess")}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {canControl && (
          <div style={{ display: "grid", gap: "0.4rem" }}>
            <span className="text-mono" style={{ fontSize: "0.75rem", opacity: 0.7 }}>
              {t("familiada.revealOrStrike")}
            </span>
            <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap" }}>
              {hiddenIndices.map((index) => (
                <PrimaryButton
                  key={index}
                  onClick={() => void handleReveal(index)}
                  disabled={isBusy}
                >
                  {answerLabelFor(index)}
                </PrimaryButton>
              ))}
              <button
                type="button"
                onClick={() => void handleStrike()}
                disabled={isBusy}
                style={{
                  padding: "0.7rem 1.4rem",
                  borderRadius: "8px",
                  border: "1px solid var(--theme-ink-muted)",
                  background: "transparent",
                  color: "var(--theme-ink)",
                  cursor: "pointer",
                }}
              >
                {t("familiada.strike")}
              </button>
            </div>
          </div>
        )}

        {question.isStealPhase && (
          <div style={{ display: "grid", gap: "0.4rem" }}>
            <span className="text-mono" style={{ fontSize: "0.75rem", opacity: 0.7 }}>
              {t("familiada.stealOpen")}
            </span>
            <select
              value={stealPlayerId ?? ""}
              onChange={(event) => setStealPlayerId(event.target.value)}
              style={{
                padding: "0.55rem 0.7rem",
                borderRadius: "8px",
                border: "1px solid var(--theme-ink-muted)",
                background: "transparent",
                color: "var(--theme-ink)",
              }}
            >
              {players.map((player) => (
                <option key={player.playerId} value={player.playerId}>
                  {player.displayName}
                </option>
              ))}
            </select>
            <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap" }}>
              {hiddenIndices.map((index) => (
                <PrimaryButton
                  key={index}
                  onClick={() => void handleSteal(index)}
                  disabled={isBusy}
                >
                  {answerLabelFor(index)}
                </PrimaryButton>
              ))}
              <button
                type="button"
                onClick={() => void handleSteal(null)}
                disabled={isBusy}
                style={{
                  padding: "0.7rem 1.4rem",
                  borderRadius: "8px",
                  border: "1px solid var(--theme-ink-muted)",
                  background: "transparent",
                  color: "var(--theme-ink)",
                  cursor: "pointer",
                }}
              >
                {t("familiada.wrongGuess")}
              </button>
            </div>
          </div>
        )}

        <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
          {canClose && (
            <PrimaryButton onClick={() => void handleClose()} disabled={isBusy}>
              {t("hostView.closeQuestion")}
            </PrimaryButton>
          )}
          {phase === "closed" && !roundCompleted && (
            <PrimaryButton onClick={() => void handleNextQuestion()} disabled={isBusy}>
              {t("hostView.nextQuestion")}
            </PrimaryButton>
          )}
          {roundCompleted && (
            <p className="text-muted" style={{ margin: 0 }}>
              {t("hostView.roundComplete")}
            </p>
          )}
        </div>

        <Scoreboard
          players={players}
          teams={teams}
          playerScores={playerScores}
          teamScores={teamScores}
        />
        <ManualScoreAward players={players} />
      </motion.div>
    </FamiliadaStage>
  );
}
