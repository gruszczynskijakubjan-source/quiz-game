import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { BuzzerButton } from "../../../../shared/ui/BuzzerButton.js";
import { CurrentResponderBanner } from "../../../../shared/ui/CurrentResponderBanner.js";
import { PhaseCountdown } from "../../../../shared/ui/PhaseCountdown.js";
import { PressFlourish, usePressFlourish } from "../../../../shared/ui/PressFlourish.js";
import { QuestionMediaImage } from "../../../../shared/ui/QuestionMediaImage.js";
import { Scoreboard } from "../../../../shared/ui/Scoreboard.js";
import { useGameSessionStore } from "../../../../shared/stores/game-session-store.js";
import { useRealtimeSocket } from "../../../../shared/realtime/realtime-socket-context.js";
import { useAudioPlayer } from "../../../../shared/audio/audio-context.js";
import { answerAbcd, sendBuzz } from "../../../../shared/realtime/realtime-client.js";
import { useTranslation } from "../../../../i18n/i18n-context.js";

/**
 * Player-side UI for the "classic-quiz" mode (docs/04-game-modes-catalog.md
 * entry 1) — the buzz-in phase then, if the moderator opens it, the ABCD
 * fallback, both from docs/00-assumptions.md §3.4.
 */
export function ClassicQuizPlayerView(): JSX.Element {
  const question = useGameSessionStore((state) => state.currentQuestion);
  const phase = useGameSessionStore((state) => state.currentQuestionPhase);
  const localPlayerId = useGameSessionStore((state) => state.localIdentity?.playerId);
  const buzzerQueue = useGameSessionStore((state) => state.buzzerQueue);
  const players = useGameSessionStore((state) => state.players);
  const teams = useGameSessionStore((state) => state.teams);
  const playerScores = useGameSessionStore((state) => state.playerScores);
  const teamScores = useGameSessionStore((state) => state.teamScores);
  const socket = useRealtimeSocket();
  const audioPlayer = useAudioPlayer();
  const { t } = useTranslation();

  const [answeredOptionIndex, setAnsweredOptionIndex] = useState<number | null>(null);
  const [isAnswerCorrect, setIsAnswerCorrect] = useState<boolean | null>(null);

  useEffect(() => {
    setAnsweredOptionIndex(null);
    setIsAnswerCorrect(null);
  }, [question?.questionId]);

  const hasLocalPlayerBuzzed = buzzerQueue.some((entry) => entry.playerId === localPlayerId);
  const canBuzz = phase === "buzzInPhase" && !hasLocalPlayerBuzzed && socket !== null;

  function handleBuzz(): void {
    if (socket !== null) {
      void sendBuzz(socket);
    }
  }

  async function handleAnswer(optionIndex: number): Promise<void> {
    if (socket === null || answeredOptionIndex !== null) {
      return;
    }

    setAnsweredOptionIndex(optionIndex);
    const result = await answerAbcd(socket, { selectedOptionIndex: optionIndex });
    const correct = result.ok ? result.correct : null;
    setIsAnswerCorrect(correct);

    if (correct !== null) {
      audioPlayer.play(correct ? "correctAnswer" : "wrongAnswer");
    }
  }

  if (question === null) {
    return <CenteredMessage text={t("playerView.waitingForQuestion")} />;
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      style={{ display: "grid", gap: "2rem", justifyItems: "center", padding: "2rem" }}
    >
      <div style={{ display: "flex", alignItems: "baseline", gap: "0.75rem" }}>
        <p className="text-mono text-muted" style={{ fontSize: "0.75rem", margin: 0 }}>
          {t("game.questionCounter", {
            current: String(question.questionNumber),
            total: String(question.totalQuestions),
          })}
        </p>
        <PhaseCountdown />
      </div>
      <p className="text-display" style={{ fontSize: "1.3rem", textAlign: "center", margin: 0 }}>
        {question.prompt}
      </p>

      {question.mediaUrl !== undefined && <QuestionMediaImage mediaUrl={question.mediaUrl} />}

      <CurrentResponderBanner buzzerQueue={buzzerQueue} />

      {phase === "buzzInPhase" && (
        <BuzzerButton
          label={hasLocalPlayerBuzzed ? t("playerView.buzzedIn") : t("playerView.buzzIn")}
          disabled={!canBuzz}
          onBuzz={handleBuzz}
        />
      )}

      {phase === "moderatorResolution" && (
        <p className="text-muted" style={{ fontSize: "0.9rem" }}>
          {t("playerView.checkingBuzz")}
        </p>
      )}

      {phase === "abcdPhase" && (
        <div style={{ display: "grid", gap: "0.6rem", width: "100%", maxWidth: "22rem" }}>
          {question.options.map((option, index) => (
            <AbcdOptionButton
              key={option}
              label={option}
              isSelected={answeredOptionIndex === index}
              isDisabled={answeredOptionIndex !== null}
              onSelect={() => void handleAnswer(index)}
            />
          ))}
          {answeredOptionIndex !== null && isAnswerCorrect !== null && (
            <p
              className="text-mono"
              style={{
                textAlign: "center",
                fontSize: "0.85rem",
                color: isAnswerCorrect ? "var(--theme-accent)" : "#e2504f",
              }}
            >
              {isAnswerCorrect ? t("playerView.correct") : t("playerView.notQuite")}
            </p>
          )}
        </div>
      )}

      {phase === "closed" && (
        <div style={{ display: "grid", gap: "1rem", width: "100%", maxWidth: "22rem" }}>
          <CenteredMessage text={t("playerView.questionClosed")} />
          <Scoreboard
            players={players}
            teams={teams}
            playerScores={playerScores}
            teamScores={teamScores}
          />
        </div>
      )}
    </motion.div>
  );
}

function AbcdOptionButton({
  label,
  isSelected,
  isDisabled,
  onSelect,
}: {
  readonly label: string;
  readonly isSelected: boolean;
  readonly isDisabled: boolean;
  readonly onSelect: () => void;
}): JSX.Element {
  const { isActive, trigger } = usePressFlourish();

  function handleClick(): void {
    trigger();
    onSelect();
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={isDisabled}
      style={{
        position: "relative",
        overflow: "hidden",
        padding: "0.75rem 1rem",
        borderRadius: "8px",
        border: `1px solid ${isSelected ? "var(--theme-accent)" : "var(--theme-ink-muted)"}`,
        background: isSelected ? "var(--theme-surface)" : "transparent",
        color: "var(--theme-ink)",
        cursor: isDisabled ? "not-allowed" : "pointer",
        fontFamily: "var(--theme-font-body)",
        fontSize: "0.95rem",
        textAlign: "left",
      }}
    >
      {label}
      <PressFlourish active={isActive} />
    </button>
  );
}

function CenteredMessage({ text }: { readonly text: string }): JSX.Element {
  return (
    <p className="text-muted" style={{ padding: "3rem 1rem", textAlign: "center" }}>
      {text}
    </p>
  );
}
