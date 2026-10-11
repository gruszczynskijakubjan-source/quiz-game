import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { PrimaryButton } from "../../../../shared/ui/PrimaryButton.js";
import { CurrentResponderBanner } from "../../../../shared/ui/CurrentResponderBanner.js";
import { QuestionMediaImage } from "../../../../shared/ui/QuestionMediaImage.js";
import { Scoreboard } from "../../../../shared/ui/Scoreboard.js";
import { PhaseCountdown } from "../../../../shared/ui/PhaseCountdown.js";
import { ManualScoreAward } from "../../../../shared/ui/ManualScoreAward.js";
import { TimerSettingsPanel } from "../../../../shared/ui/TimerSettingsPanel.js";
import { ModeratorAnswer } from "../../../../shared/ui/ModeratorAnswer.js";
import { RoundSwitcher } from "../../../../shared/ui/RoundSwitcher.js";
import { RevealedAnswerBanner } from "../../../../shared/ui/RevealedAnswerBanner.js";
import { AbcdAnswersPanel } from "./AbcdAnswersPanel.js";
import { useGameSessionStore } from "../../../../shared/stores/game-session-store.js";
import { useRealtimeSocket } from "../../../../shared/realtime/realtime-socket-context.js";
import {
  advancePhase,
  nextQuestion,
  resolveBuzz,
} from "../../../../shared/realtime/realtime-client.js";
import { useTranslation, type TFunction } from "../../../../i18n/i18n-context.js";

/**
 * Host-side UI for "classic-quiz": shows arrival order and gives the
 * moderator the resolve/reject/ABCD/next-question controls from
 * docs/07-realtime-flow-and-resilience.md §1 and docs/08-api-surface.md §2.
 * "Open ABCD" and "Close question" are available from the buzz-in phase
 * too, not only after reviewing a buzz — nobody buzzing in at all is a
 * normal outcome, and the moderator must still be able to move on
 * (docs/00-assumptions.md §3.4 point 3). The buzzer queue is selectable
 * (defaulting to whoever arrived first) so rejecting the first player
 * doesn't block judging the next one in line.
 */
export function ClassicQuizHostView(): JSX.Element {
  const question = useGameSessionStore((state) => state.currentQuestion);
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

  async function handleAdvance(targetPhase: "abcdPhase" | "closed"): Promise<void> {
    if (socket === null) {
      return;
    }
    setIsBusy(true);
    await advancePhase(socket, { targetPhase });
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

  const canResolveBuzzes = phase === "buzzInPhase" || phase === "moderatorResolution";
  const canOpenAbcd = phase === "buzzInPhase" || phase === "moderatorResolution";
  const canClose =
    phase === "buzzInPhase" || phase === "moderatorResolution" || phase === "abcdPhase";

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
          · {phaseLabel(phase, t)}
        </p>
        <PhaseCountdown />
      </div>
      <RoundSwitcher />
      <ModeratorAnswer questionId={question.questionId} />
      <h2 className="text-display" style={{ fontSize: "1.4rem", margin: 0 }}>
        {question.prompt}
      </h2>

      {question.mediaUrl !== undefined && <QuestionMediaImage mediaUrl={question.mediaUrl} />}

      <RevealedAnswerBanner questionId={question.questionId} />
      <AbcdAnswersPanel questionId={question.questionId} options={question.options} />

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
        {canOpenAbcd && (
          <PrimaryButton onClick={() => void handleAdvance("abcdPhase")} disabled={isBusy}>
            {t("hostView.openAbcd")}
          </PrimaryButton>
        )}
        {canClose && (
          <PrimaryButton onClick={() => void handleAdvance("closed")} disabled={isBusy}>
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
      <TimerSettingsPanel />
    </motion.div>
  );
}

function phaseLabel(phase: string | null, t: TFunction): string {
  switch (phase) {
    case "buzzInPhase":
      return t("hostView.phaseBuzzIn");
    case "moderatorResolution":
      return t("hostView.phaseReviewing");
    case "abcdPhase":
      return t("hostView.phaseAbcdOpen");
    case "closed":
      return t("hostView.phaseClosed");
    default:
      return t("hostView.phasePresenting");
  }
}
