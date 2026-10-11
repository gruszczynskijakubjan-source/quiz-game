import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { RevealedAnswerBanner } from "../../../../shared/ui/RevealedAnswerBanner.js";
import { PrimaryButton } from "../../../../shared/ui/PrimaryButton.js";
import { CurrentResponderBanner } from "../../../../shared/ui/CurrentResponderBanner.js";
import { ModeratorAnswer } from "../../../../shared/ui/ModeratorAnswer.js";
import { RoundSwitcher } from "../../../../shared/ui/RoundSwitcher.js";
import { Scoreboard } from "../../../../shared/ui/Scoreboard.js";
import { ManualScoreAward } from "../../../../shared/ui/ManualScoreAward.js";
import { useGameSessionStore } from "../../../../shared/stores/game-session-store.js";
import { useRealtimeSocket } from "../../../../shared/realtime/realtime-socket-context.js";
import {
  advancePhase,
  controlMusicPlayback,
  nextQuestion,
  resolveBuzz,
} from "../../../../shared/realtime/realtime-client.js";
import { useTranslation } from "../../../../i18n/i18n-context.js";
import { MusicFragmentPlayer } from "./MusicFragmentPlayer.js";
import { MusicVisualizer } from "./MusicVisualizer.js";
import { useMusicPosition } from "./use-music-position.js";

/**
 * Host-side UI for "guess-the-music": the same buzz/resolve/score
 * controls GuessThePictureHostView has, with play / pause / start-over
 * controls for the fragment in place of the picture reveal. The
 * moderator's device always plays the fragment — in a moderator-only
 * round it is the only one that does.
 */
export function GuessTheMusicHostView(): JSX.Element {
  const question = useGameSessionStore((state) => state.musicQuestion);
  const phase = useGameSessionStore((state) => state.currentQuestionPhase);
  const buzzerQueue = useGameSessionStore((state) => state.buzzerQueue);
  const players = useGameSessionStore((state) => state.players);
  const teams = useGameSessionStore((state) => state.teams);
  const playerScores = useGameSessionStore((state) => state.playerScores);
  const teamScores = useGameSessionStore((state) => state.teamScores);
  const roundCompleted = useGameSessionStore((state) => state.roundCompleted);
  const socket = useRealtimeSocket();
  const { t } = useTranslation();
  const position = useMusicPosition();

  const [selectedPlayerId, setSelectedPlayerId] = useState<string | null>(null);
  const [isBusy, setIsBusy] = useState(false);

  useEffect(() => {
    setSelectedPlayerId(buzzerQueue[0]?.playerId ?? null);
  }, [question?.questionId, buzzerQueue]);

  async function runAction(action: () => Promise<unknown>): Promise<void> {
    if (socket === null) {
      return;
    }
    setIsBusy(true);
    await action();
    setIsBusy(false);
  }

  if (question === null || socket === null) {
    return (
      <p className="text-muted" style={{ textAlign: "center", padding: "3rem" }}>
        {t("hostView.presenting")}
      </p>
    );
  }

  const isOpen = phase === "buzzInPhase" || phase === "moderatorResolution";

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
      <p className="text-mono" style={{ fontSize: "0.75rem", margin: 0, opacity: 0.7 }}>
        {t("game.questionCounter", {
          current: String(question.questionNumber),
          total: String(question.totalQuestions),
        })}{" "}
        · {t(question.playOn === "everyone" ? "music.playsOnEveryone" : "music.playsOnModerator")}
      </p>

      <RoundSwitcher />
      <ModeratorAnswer questionId={question.questionId} />
      <RevealedAnswerBanner questionId={question.questionId} />

      <MusicVisualizer position={position} />
      {question.audioUrl !== null && (
        <MusicFragmentPlayer
          audioUrl={question.audioUrl}
          startSeconds={question.startSeconds}
          position={position}
        />
      )}

      <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
        <PrimaryButton
          onClick={() =>
            void controlMusicPlayback(socket, { action: position.isPlaying ? "pause" : "play" })
          }
        >
          {t(position.isPlaying ? "music.pause" : "music.play")}
        </PrimaryButton>
        <PrimaryButton onClick={() => void controlMusicPlayback(socket, { action: "restart" })}>
          {t("music.restart")}
        </PrimaryButton>
      </div>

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
            disabled={!isOpen}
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
        {isOpen && (
          <>
            <PrimaryButton
              onClick={() =>
                void runAction(() =>
                  resolveBuzz(socket, { playerId: selectedPlayerId ?? "", outcome: "correct" }),
                )
              }
              disabled={isBusy || selectedPlayerId === null}
            >
              {t("hostView.acceptAnswer")}
            </PrimaryButton>
            <PrimaryButton
              onClick={() =>
                void runAction(() =>
                  resolveBuzz(socket, { playerId: selectedPlayerId ?? "", outcome: "incorrect" }),
                )
              }
              disabled={isBusy || selectedPlayerId === null}
            >
              {t("hostView.reject")}
            </PrimaryButton>
            <PrimaryButton
              onClick={() => void runAction(() => advancePhase(socket, { targetPhase: "closed" }))}
              disabled={isBusy}
            >
              {t("hostView.closeQuestion")}
            </PrimaryButton>
          </>
        )}
        {phase === "closed" && !roundCompleted && (
          <PrimaryButton
            onClick={() => void runAction(() => nextQuestion(socket))}
            disabled={isBusy}
          >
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
