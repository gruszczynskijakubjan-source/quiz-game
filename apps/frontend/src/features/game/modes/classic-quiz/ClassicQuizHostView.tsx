import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { PrimaryButton } from "../../../../shared/ui/PrimaryButton.js";
import { useGameSessionStore } from "../../../../shared/stores/game-session-store.js";
import { useRealtimeSocket } from "../../../../shared/realtime/realtime-socket-context.js";
import {
  advancePhase,
  nextQuestion,
  resolveBuzz,
} from "../../../../shared/realtime/realtime-client.js";

/**
 * Host-side UI for "classic-quiz": shows arrival order and gives the
 * moderator the resolve/reject/ABCD/next-question controls from
 * docs/07-realtime-flow-and-resilience.md §1 and
 * docs/08-api-surface.md §2. The moderator selects who in the buzzer queue
 * to judge (defaulting to whoever arrived first) rather than the UI always
 * acting on the first entry, since a rejected player must not block judging
 * the next one in line.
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
        Presenting the first question…
      </p>
    );
  }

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
        Question {question.questionNumber} / {question.totalQuestions} · {phaseLabel(phase)}
      </p>
      <h2 className="text-display" style={{ fontSize: "1.4rem", margin: 0 }}>
        {question.prompt}
      </h2>

      <div style={{ display: "grid", gap: "0.4rem" }}>
        {buzzerQueue.length === 0 && (
          <p className="text-muted" style={{ fontSize: "0.85rem", margin: 0 }}>
            Nobody has buzzed in yet.
          </p>
        )}
        {buzzerQueue.map((entry) => (
          <button
            key={entry.playerId}
            type="button"
            onClick={() => setSelectedPlayerId(entry.playerId)}
            disabled={phase === "abcdPhase" || phase === "closed"}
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
        {(phase === "buzzInPhase" || phase === "moderatorResolution") && (
          <>
            <PrimaryButton
              onClick={() => void handleResolve("correct")}
              disabled={isBusy || selectedPlayerId === null}
            >
              Accept answer
            </PrimaryButton>
            <PrimaryButton
              onClick={() => void handleResolve("incorrect")}
              disabled={isBusy || selectedPlayerId === null}
            >
              Reject
            </PrimaryButton>
          </>
        )}
        {phase === "moderatorResolution" && (
          <>
            <PrimaryButton onClick={() => void handleAdvance("abcdPhase")} disabled={isBusy}>
              Open ABCD
            </PrimaryButton>
            <PrimaryButton onClick={() => void handleAdvance("closed")} disabled={isBusy}>
              Close question
            </PrimaryButton>
          </>
        )}
        {phase === "abcdPhase" && (
          <PrimaryButton onClick={() => void handleAdvance("closed")} disabled={isBusy}>
            Close question
          </PrimaryButton>
        )}
        {phase === "closed" && !roundCompleted && (
          <PrimaryButton onClick={() => void handleNextQuestion()} disabled={isBusy}>
            Next question
          </PrimaryButton>
        )}
        {roundCompleted && (
          <p className="text-muted" style={{ margin: 0 }}>
            Round complete — no more questions.
          </p>
        )}
      </div>

      <ScoreboardPanel
        players={players}
        teams={teams}
        playerScores={playerScores}
        teamScores={teamScores}
      />
    </motion.div>
  );
}

function phaseLabel(phase: string | null): string {
  switch (phase) {
    case "buzzInPhase":
      return "Buzz-in phase";
    case "moderatorResolution":
      return "Reviewing";
    case "abcdPhase":
      return "ABCD open";
    case "closed":
      return "Closed";
    default:
      return "Presenting";
  }
}

function ScoreboardPanel({
  players,
  teams,
  playerScores,
  teamScores,
}: {
  readonly players: ReturnType<typeof useGameSessionStore.getState>["players"];
  readonly teams: ReturnType<typeof useGameSessionStore.getState>["teams"];
  readonly playerScores: ReturnType<typeof useGameSessionStore.getState>["playerScores"];
  readonly teamScores: ReturnType<typeof useGameSessionStore.getState>["teamScores"];
}): JSX.Element {
  return (
    <div
      style={{
        borderTop: "1px solid var(--theme-ink-muted)",
        paddingTop: "1rem",
        display: "grid",
        gap: "0.5rem",
      }}
    >
      <h3 className="text-mono" style={{ fontSize: "0.75rem", margin: 0, opacity: 0.7 }}>
        Scoreboard
      </h3>
      {teams.map((team) => {
        const score = teamScores.find((entry) => entry.teamId === team.teamId);
        return (
          <div
            key={team.teamId}
            style={{ display: "flex", justifyContent: "space-between", fontSize: "0.9rem" }}
          >
            <span>{team.teamName}</span>
            <span className="text-mono">
              {(score?.systemPoints ?? 0) + (score?.manualPoints ?? 0)}
            </span>
          </div>
        );
      })}
      {players
        .filter((player) => player.teamId === null)
        .map((player) => {
          const score = playerScores.find((entry) => entry.playerId === player.playerId);
          return (
            <div
              key={player.playerId}
              style={{ display: "flex", justifyContent: "space-between", fontSize: "0.9rem" }}
            >
              <span>{player.displayName}</span>
              <span className="text-mono">
                {(score?.systemPoints ?? 0) + (score?.manualPoints ?? 0)}
              </span>
            </div>
          );
        })}
    </div>
  );
}
