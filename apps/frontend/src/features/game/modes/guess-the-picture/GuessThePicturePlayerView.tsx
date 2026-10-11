import { motion } from "framer-motion";
import { RevealedAnswerBanner } from "../../../../shared/ui/RevealedAnswerBanner.js";
import { BuzzerButton } from "../../../../shared/ui/BuzzerButton.js";
import { CurrentResponderBanner } from "../../../../shared/ui/CurrentResponderBanner.js";
import { FullscreenPictureOverlay } from "../../../../shared/ui/FullscreenPictureOverlay.js";
import { PictureReveal } from "../../../../shared/ui/PictureReveal.js";
import { Scoreboard } from "../../../../shared/ui/Scoreboard.js";
import { useGameSessionStore } from "../../../../shared/stores/game-session-store.js";
import { useRealtimeSocket } from "../../../../shared/realtime/realtime-socket-context.js";
import { sendBuzz } from "../../../../shared/realtime/realtime-client.js";
import { useTranslation } from "../../../../i18n/i18n-context.js";
import { PictureRevealCountdown } from "./PictureRevealCountdown.js";
import { useRevealPercent } from "./use-reveal-percent.js";

/**
 * Player-side UI for "guess-the-picture" (docs/04-game-modes-catalog.md):
 * the image reveals gradually while players wait to buzz in, then the
 * moderator judges the guess the same way classic-quiz's buzz-in flow
 * works — this mode only differs in what a question looks like and how
 * it reveals, not in how buzzing/scoring happens.
 */
export function GuessThePicturePlayerView(): JSX.Element {
  const question = useGameSessionStore((state) => state.pictureQuestion);
  const phase = useGameSessionStore((state) => state.currentQuestionPhase);
  const localPlayerId = useGameSessionStore((state) => state.localIdentity?.playerId);
  const buzzerQueue = useGameSessionStore((state) => state.buzzerQueue);
  const players = useGameSessionStore((state) => state.players);
  const teams = useGameSessionStore((state) => state.teams);
  const playerScores = useGameSessionStore((state) => state.playerScores);
  const teamScores = useGameSessionStore((state) => state.teamScores);
  const pictureFullscreen = useGameSessionStore((state) => state.pictureFullscreen);
  const socket = useRealtimeSocket();
  const { t } = useTranslation();
  const revealedAnswer = useGameSessionStore((state) => state.revealedAnswer);
  const isAnswerOut = revealedAnswer !== null && revealedAnswer.questionId === question?.questionId;
  // Once the answer is out, the whole picture is too.
  const revealPercent = useRevealPercent(isAnswerOut);

  const hasLocalPlayerBuzzed = buzzerQueue.some((entry) => entry.playerId === localPlayerId);
  const canBuzz = phase === "buzzInPhase" && !hasLocalPlayerBuzzed && socket !== null;

  function handleBuzz(): void {
    if (socket !== null) {
      void sendBuzz(socket);
    }
  }

  if (question === null) {
    return (
      <p className="text-muted" style={{ padding: "3rem 1rem", textAlign: "center" }}>
        {t("playerView.waitingForQuestion")}
      </p>
    );
  }

  const isFullscreen = pictureFullscreen && phase !== "closed";

  const gameplay = (
    <>
      <div style={{ display: "flex", alignItems: "baseline", gap: "0.75rem" }}>
        <p className="text-mono text-muted" style={{ fontSize: "0.75rem", margin: 0 }}>
          {t("game.questionCounter", {
            current: String(question.questionNumber),
            total: String(question.totalQuestions),
          })}
        </p>
        <PictureRevealCountdown />
      </div>

      <PictureReveal
        imageUrl={question.imageUrl}
        revealPercent={revealPercent}
        revealStyle={question.revealStyle}
        revealSeed={question.questionId}
        fullscreen={isFullscreen}
      />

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
    </>
  );

  if (isFullscreen) {
    return (
      <FullscreenPictureOverlay>
        <div style={{ display: "grid", gap: "1.5rem", justifyItems: "center" }}>{gameplay}</div>
      </FullscreenPictureOverlay>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      style={{ display: "grid", gap: "1.5rem", justifyItems: "center", padding: "2rem" }}
    >
      {gameplay}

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
