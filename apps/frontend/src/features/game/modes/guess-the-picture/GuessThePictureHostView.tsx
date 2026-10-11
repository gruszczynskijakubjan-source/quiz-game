import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { RevealedAnswerBanner } from "../../../../shared/ui/RevealedAnswerBanner.js";
import { PrimaryButton } from "../../../../shared/ui/PrimaryButton.js";
import { CurrentResponderBanner } from "../../../../shared/ui/CurrentResponderBanner.js";
import { PictureReveal } from "../../../../shared/ui/PictureReveal.js";
import { PictureRevealSettingsPanel } from "../../../../shared/ui/PictureRevealSettingsPanel.js";
import { ModeratorAnswer } from "../../../../shared/ui/ModeratorAnswer.js";
import { RoundSwitcher } from "../../../../shared/ui/RoundSwitcher.js";
import { PictureRevealCountdown } from "./PictureRevealCountdown.js";
import { Scoreboard } from "../../../../shared/ui/Scoreboard.js";
import { ManualScoreAward } from "../../../../shared/ui/ManualScoreAward.js";
import { useGameSessionStore } from "../../../../shared/stores/game-session-store.js";
import { useRealtimeSocket } from "../../../../shared/realtime/realtime-socket-context.js";
import {
  advancePhase,
  nextQuestion,
  resolveBuzz,
  revealMore,
  setPictureFullscreen,
} from "../../../../shared/realtime/realtime-client.js";
import { useTranslation } from "../../../../i18n/i18n-context.js";
import { useRevealPercent } from "./use-reveal-percent.js";

const FULLY_REVEALED_PERCENT = 100;

/**
 * Host-side UI for "guess-the-picture": the same buzz/resolve/score
 * controls ClassicQuizHostView uses (docs/07-realtime-flow-and-resilience.md §1),
 * plus a "reveal more" control that only does anything in "moderator"
 * reveal mode — in "timer" mode the reveal runs itself and this button is
 * simply not shown.
 */
export function GuessThePictureHostView(): JSX.Element {
  const question = useGameSessionStore((state) => state.pictureQuestion);
  const phase = useGameSessionStore((state) => state.currentQuestionPhase);
  const buzzerQueue = useGameSessionStore((state) => state.buzzerQueue);
  const players = useGameSessionStore((state) => state.players);
  const teams = useGameSessionStore((state) => state.teams);
  const playerScores = useGameSessionStore((state) => state.playerScores);
  const teamScores = useGameSessionStore((state) => state.teamScores);
  const roundCompleted = useGameSessionStore((state) => state.roundCompleted);
  const pictureFullscreen = useGameSessionStore((state) => state.pictureFullscreen);
  const socket = useRealtimeSocket();
  const { t } = useTranslation();
  const revealPercent = useRevealPercent();

  const [selectedPlayerId, setSelectedPlayerId] = useState<string | null>(null);
  const [isBusy, setIsBusy] = useState(false);

  useEffect(() => {
    setSelectedPlayerId(buzzerQueue[0]?.playerId ?? null);
  }, [question?.questionId, buzzerQueue]);

  async function handleResolve(outcome: "correct" | "incorrect"): Promise<void> {
    if (socket === null || selectedPlayerId === null) {
      return;
    }
    setIsBusy(true);
    await resolveBuzz(socket, { playerId: selectedPlayerId, outcome });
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

  async function handleRevealMore(): Promise<void> {
    if (socket === null) {
      return;
    }
    await revealMore(socket);
  }

  async function handleNextQuestion(): Promise<void> {
    if (socket === null) {
      return;
    }
    setIsBusy(true);
    await nextQuestion(socket);
    setIsBusy(false);
  }

  async function handleToggleFullscreen(): Promise<void> {
    if (socket === null) {
      return;
    }
    await setPictureFullscreen(socket, { enabled: !pictureFullscreen });
  }

  if (question === null) {
    return (
      <p className="text-muted" style={{ textAlign: "center", padding: "3rem" }}>
        {t("hostView.presenting")}
      </p>
    );
  }

  const canResolveBuzzes = phase === "buzzInPhase" || phase === "moderatorResolution";
  const canClose = phase === "buzzInPhase" || phase === "moderatorResolution";
  const canRevealMore = question.revealMode === "moderator" && canResolveBuzzes;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="surface"
      style={{
        padding: "2rem",
        display: "grid",
        gap: "1.5rem",
        maxWidth: "36rem",
        margin: "0 auto",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
        <p className="text-mono" style={{ fontSize: "0.75rem", margin: 0, opacity: 0.7 }}>
          {t("game.questionCounter", {
            current: String(question.questionNumber),
            total: String(question.totalQuestions),
          })}{" "}
          · {Math.round(revealPercent)}%
        </p>
        <PictureRevealCountdown />
        <PrimaryButton onClick={() => void handleToggleFullscreen()}>
          {t(pictureFullscreen ? "pictureHostView.fullscreenOff" : "pictureHostView.fullscreenOn")}
        </PrimaryButton>
      </div>

      <RoundSwitcher />
      <ModeratorAnswer questionId={question.questionId} imageUrl={question.imageUrl} />
      <RevealedAnswerBanner questionId={question.questionId} />
      <PictureRevealSettingsPanel />

      <PictureReveal
        imageUrl={question.imageUrl}
        revealPercent={revealPercent}
        revealStyle={question.revealStyle}
        revealSeed={question.questionId}
      />

      {canRevealMore && (
        <PrimaryButton
          onClick={() => void handleRevealMore()}
          disabled={revealPercent >= FULLY_REVEALED_PERCENT}
        >
          {t("pictureHostView.revealMore")}
        </PrimaryButton>
      )}

      <CurrentResponderBanner buzzerQueue={buzzerQueue} />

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
            disabled={!canResolveBuzzes}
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
      </div>

      <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
        {canResolveBuzzes && (
          <>
            <PrimaryButton
              onClick={() => void handleResolve("correct")}
              disabled={isBusy || selectedPlayerId === null}
            >
              {t("hostView.acceptAnswer")}
            </PrimaryButton>
            <PrimaryButton
              onClick={() => void handleResolve("incorrect")}
              disabled={isBusy || selectedPlayerId === null}
            >
              {t("hostView.reject")}
            </PrimaryButton>
          </>
        )}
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
  );
}
