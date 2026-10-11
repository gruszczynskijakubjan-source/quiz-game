import { motion } from "framer-motion";
import { BuzzerButton } from "../../../../shared/ui/BuzzerButton.js";
import { Scoreboard } from "../../../../shared/ui/Scoreboard.js";
import { useGameSessionStore } from "../../../../shared/stores/game-session-store.js";
import { useRealtimeSocket } from "../../../../shared/realtime/realtime-socket-context.js";
import { sendBuzz } from "../../../../shared/realtime/realtime-client.js";
import { useTranslation } from "../../../../i18n/i18n-context.js";
import { FamiliadaStage } from "./FamiliadaStage.js";

/**
 * Player-side UI for "familiada" (docs/04-game-modes-catalog.md). The
 * board belongs on the big screen — the viewer window on the TV — so a
 * player's phone shows just the question, whose turn it is and the
 * buzzer. An observer (the viewer screen itself) gets the full studio
 * board instead, and no buzzer.
 */
export function FamiliadaPlayerView(): JSX.Element {
  const question = useGameSessionStore((state) => state.familiadaQuestion);
  const phase = useGameSessionStore((state) => state.currentQuestionPhase);
  const localPlayerId = useGameSessionStore((state) => state.localIdentity?.playerId);
  const buzzerQueue = useGameSessionStore((state) => state.buzzerQueue);
  const players = useGameSessionStore((state) => state.players);
  const teams = useGameSessionStore((state) => state.teams);
  const playerScores = useGameSessionStore((state) => state.playerScores);
  const teamScores = useGameSessionStore((state) => state.teamScores);
  const isObserver = useGameSessionStore((state) => state.localIdentity?.role === "observer");
  const socket = useRealtimeSocket();
  const { t } = useTranslation();

  const hasLocalPlayerBuzzed = buzzerQueue.some((entry) => entry.playerId === localPlayerId);
  const canBuzz =
    phase === "buzzInPhase" &&
    question?.controllingPlayerId === null &&
    !hasLocalPlayerBuzzed &&
    socket !== null;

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

  const controllingPlayer = players.find(
    (player) => player.playerId === question.controllingPlayerId,
  );

  const controls = (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      style={{ display: "grid", gap: "1.25rem", justifyItems: "center" }}
    >
      <p className="text-mono text-muted" style={{ fontSize: "0.75rem", margin: 0 }}>
        {t("game.questionCounter", {
          current: String(question.questionNumber),
          total: String(question.totalQuestions),
        })}
      </p>

      {!isObserver && (
        <p
          className="text-display"
          style={{ fontSize: "1.5rem", textAlign: "center", margin: 0, maxWidth: "26rem" }}
        >
          {question.prompt}
        </p>
      )}

      {question.currentAnswererPlayerId === localPlayerId && (
        <p
          className="text-mono"
          style={{ color: "var(--theme-accent)", margin: 0, fontSize: "1rem" }}
        >
          {t("familiada.yourTurn")}
        </p>
      )}

      {question.isStealPhase && (
        <p className="text-mono" style={{ color: "var(--theme-accent)", margin: 0 }}>
          {t("familiada.stealOpen")}
        </p>
      )}

      {controllingPlayer !== undefined && !question.isStealPhase && (
        <p className="text-muted" style={{ fontSize: "0.85rem", margin: 0 }}>
          {t("familiada.inControl", { name: controllingPlayer.displayName })}
        </p>
      )}

      {!isObserver && phase === "buzzInPhase" && question.controllingPlayerId === null && (
        <BuzzerButton
          label={hasLocalPlayerBuzzed ? t("playerView.buzzedIn") : t("playerView.buzzIn")}
          disabled={!canBuzz}
          onBuzz={handleBuzz}
        />
      )}

      {phase === "moderatorResolution" && question.controllingPlayerId === null && (
        <p className="text-muted" style={{ fontSize: "0.9rem" }}>
          {t("playerView.checkingBuzz")}
        </p>
      )}

      {phase === "closed" && (
        <div style={{ display: "grid", gap: "1rem", width: "100%", maxWidth: "22rem" }}>
          <p className="text-muted" style={{ textAlign: "center", margin: 0 }}>
            {t("playerView.questionClosed")}
          </p>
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

  if (!isObserver) {
    return (
      <div style={{ display: "grid", justifyItems: "center", padding: "2.5rem 1rem" }}>
        {controls}
      </div>
    );
  }

  return (
    <FamiliadaStage
      question={question}
      players={players}
      teams={teams}
      playerScores={playerScores}
      teamScores={teamScores}
      buzzerQueue={buzzerQueue}
    >
      {controls}
    </FamiliadaStage>
  );
}
