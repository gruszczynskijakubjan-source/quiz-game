import { useEffect, useState } from "react";
import { RevealedAnswerBanner } from "../../../../shared/ui/RevealedAnswerBanner.js";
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
  const isObserver = useGameSessionStore((state) => state.localIdentity?.role === "observer");
  const ownAbcdAnswer = useGameSessionStore((state) => state.ownAbcdAnswer);
  const setOwnAbcdAnswer = useGameSessionStore((state) => state.setOwnAbcdAnswer);
  const revealedAnswer = useGameSessionStore((state) => state.revealedAnswer);
  const socket = useRealtimeSocket();
  const audioPlayer = useAudioPlayer();
  const { t } = useTranslation();

  const [isAnswerCorrect, setIsAnswerCorrect] = useState<boolean | null>(null);

  useEffect(() => {
    setIsAnswerCorrect(null);
  }, [question?.questionId]);

  // Kept in the store rather than here, so a refresh or a reconnect
  // still shows the pick — the server allows only one per question.
  const answeredOptionIndex =
    ownAbcdAnswer !== null && ownAbcdAnswer.questionId === question?.questionId
      ? ownAbcdAnswer.optionIndex
      : null;
  const correctOptionIndex =
    revealedAnswer !== null && revealedAnswer.questionId === question?.questionId
      ? revealedAnswer.correctOptionIndex
      : null;

  const hasLocalPlayerBuzzed = buzzerQueue.some((entry) => entry.playerId === localPlayerId);
  const canBuzz = phase === "buzzInPhase" && !hasLocalPlayerBuzzed && socket !== null;

  function handleBuzz(): void {
    if (socket !== null) {
      void sendBuzz(socket);
    }
  }

  async function handleAnswer(optionIndex: number): Promise<void> {
    if (socket === null || answeredOptionIndex !== null || question === null || isObserver) {
      return;
    }

    setOwnAbcdAnswer(question.questionId, optionIndex);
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

      {(phase === "abcdPhase" || (phase === "closed" && correctOptionIndex !== null)) && (
        <div style={{ display: "grid", gap: "0.6rem", width: "100%", maxWidth: "22rem" }}>
          {question.options.map((option, index) => (
            <AbcdOptionButton
              key={option}
              label={option}
              isSelected={answeredOptionIndex === index}
              isDisabled={answeredOptionIndex !== null || isObserver || phase !== "abcdPhase"}
              outcome={optionOutcome(index, correctOptionIndex, answeredOptionIndex)}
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
          <RevealedAnswerBanner questionId={question.questionId} />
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
  outcome,
  onSelect,
}: {
  readonly label: string;
  readonly isSelected: boolean;
  readonly isDisabled: boolean;
  /** Once the answer is out: the right option, or the wrong one this player picked. */
  readonly outcome: OptionOutcome;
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
        ...optionLook(outcome, isSelected),
        color: "var(--theme-ink)",
        cursor: isDisabled ? "default" : "pointer",
        fontFamily: "var(--theme-font-body)",
        fontSize: "0.95rem",
        textAlign: "left",
      }}
    >
      {OUTCOME_MARK[outcome ?? "none"]}
      {label}
      <PressFlourish active={isActive} />
    </button>
  );
}

type OptionOutcome = "correct" | "wrong" | null;

const OUTCOME_MARK = { correct: "✓ ", wrong: "✗ ", none: "" } as const;

/** Once the answer is out: the right option is marked, and so is this player's wrong pick. */
function optionOutcome(
  index: number,
  correctOptionIndex: number | null,
  answeredOptionIndex: number | null,
): OptionOutcome {
  if (correctOptionIndex === null) {
    return null;
  }
  if (index === correctOptionIndex) {
    return "correct";
  }
  return answeredOptionIndex === index ? "wrong" : null;
}

const OPTION_LOOKS = {
  correct: {
    border: "2px solid var(--theme-accent)",
    background: "color-mix(in srgb, var(--theme-accent) 22%, transparent)",
    fontWeight: "bold",
  },
  wrong: {
    border: "2px solid #e2504f",
    background: "color-mix(in srgb, #e2504f 18%, transparent)",
  },
  selected: { border: "1px solid var(--theme-accent)", background: "var(--theme-surface)" },
  idle: { border: "1px solid var(--theme-ink-muted)", background: "transparent" },
} as const;

function optionLook(
  outcome: OptionOutcome,
  isSelected: boolean,
): (typeof OPTION_LOOKS)[keyof typeof OPTION_LOOKS] {
  if (outcome !== null) {
    return OPTION_LOOKS[outcome];
  }
  return isSelected ? OPTION_LOOKS.selected : OPTION_LOOKS.idle;
}

function CenteredMessage({ text }: { readonly text: string }): JSX.Element {
  return (
    <p className="text-muted" style={{ padding: "3rem 1rem", textAlign: "center" }}>
      {text}
    </p>
  );
}
