import { motion } from "framer-motion";
import { RevealedAnswerBanner } from "../../../../shared/ui/RevealedAnswerBanner.js";
import { BuzzerButton } from "../../../../shared/ui/BuzzerButton.js";
import { CurrentResponderBanner } from "../../../../shared/ui/CurrentResponderBanner.js";
import { Scoreboard } from "../../../../shared/ui/Scoreboard.js";
import { useGameSessionStore } from "../../../../shared/stores/game-session-store.js";
import { useRealtimeSocket } from "../../../../shared/realtime/realtime-socket-context.js";
import { sendBuzz } from "../../../../shared/realtime/realtime-client.js";
import { useTranslation } from "../../../../i18n/i18n-context.js";
import { MusicFragmentPlayer } from "./MusicFragmentPlayer.js";
import { MusicVisualizer } from "./MusicVisualizer.js";
import { useMusicPosition } from "./use-music-position.js";

/**
 * Player-side UI for "guess-the-music": an equalizer that follows the
 * fragment while it plays, and the buzzer. The phone plays the fragment
 * itself only when the round is set to play on everyone's device; in a
 * moderator-only round it never even learns where the audio lives.
 */
export function GuessTheMusicPlayerView(): JSX.Element {
  const question = useGameSessionStore((state) => state.musicQuestion);
  const phase = useGameSessionStore((state) => state.currentQuestionPhase);
  const localPlayerId = useGameSessionStore((state) => state.localIdentity?.playerId);
  const buzzerQueue = useGameSessionStore((state) => state.buzzerQueue);
  const players = useGameSessionStore((state) => state.players);
  const teams = useGameSessionStore((state) => state.teams);
  const playerScores = useGameSessionStore((state) => state.playerScores);
  const teamScores = useGameSessionStore((state) => state.teamScores);
  const socket = useRealtimeSocket();
  const { t } = useTranslation();
  const position = useMusicPosition();

  const hasLocalPlayerBuzzed = buzzerQueue.some((entry) => entry.playerId === localPlayerId);
  const canBuzz = phase === "buzzInPhase" && !hasLocalPlayerBuzzed && socket !== null;

  if (question === null) {
    return (
      <p className="text-muted" style={{ padding: "3rem 1rem", textAlign: "center" }}>
        {t("playerView.waitingForQuestion")}
      </p>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      style={{
        display: "grid",
        gap: "1.5rem",
        justifyItems: "center",
        padding: "2rem",
        maxWidth: "32rem",
        margin: "0 auto",
      }}
    >
      <p className="text-mono text-muted" style={{ fontSize: "0.75rem", margin: 0 }}>
        {t("game.questionCounter", {
          current: String(question.questionNumber),
          total: String(question.totalQuestions),
        })}
      </p>
      <h2 style={{ margin: 0, textAlign: "center" }}>{t("music.prompt")}</h2>

      <MusicVisualizer position={position} />
      {question.audioUrl !== null && (
        <MusicFragmentPlayer
          audioUrl={question.audioUrl}
          startSeconds={question.startSeconds}
          position={position}
        />
      )}

      <CurrentResponderBanner buzzerQueue={buzzerQueue} />

      {phase === "buzzInPhase" && (
        <BuzzerButton
          label={hasLocalPlayerBuzzed ? t("playerView.buzzedIn") : t("playerView.buzzIn")}
          disabled={!canBuzz}
          onBuzz={() => {
            if (socket !== null) {
              void sendBuzz(socket);
            }
          }}
        />
      )}

      {phase === "moderatorResolution" && (
        <p className="text-muted" style={{ fontSize: "0.9rem" }}>
          {t("playerView.checkingBuzz")}
        </p>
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
