import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { PrimaryButton } from "../../../../shared/ui/PrimaryButton.js";
import { CurrentResponderBanner } from "../../../../shared/ui/CurrentResponderBanner.js";
import { RoundSwitcher } from "../../../../shared/ui/RoundSwitcher.js";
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
  familiadaRevealRemaining,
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
    // The backend already knows whose turn it is once the pass has moved;
    // before that nobody has been nominated, so the buzz order decides.
    setSelectedPlayerId(question?.currentAnswererPlayerId ?? buzzerQueue[0]?.playerId ?? null);
  }, [question?.questionId, question?.currentAnswererPlayerId, buzzerQueue]);

  useEffect(() => {
    // The steal belongs to the other side, so it opens on one of theirs.
    setStealPlayerId(
      question?.currentAnswererPlayerId ??
        players.find(
          (player) =>
            player.role === "player" &&
            (question?.stealTeamId === null || player.teamId === question?.stealTeamId),
        )?.playerId ??
        null,
    );
  }, [question?.isStealPhase, question?.stealTeamId, question?.currentAnswererPlayerId, players]);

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

  async function handleRevealRemaining(): Promise<void> {
    if (socket === null) {
      return;
    }
    setIsBusy(true);
    await familiadaRevealRemaining(socket);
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
  const canResolveFaceoff = !hasControl && !question.isResolved;
  const revealedIndices = new Set(question.revealedAnswers.map((slot) => slot.index));
  const hiddenIndices = Array.from(
    { length: question.answerCount },
    (_unused, index) => index,
  ).filter((index) => !revealedIndices.has(index));
  const canControl = hasControl && !question.isStealPhase && !question.isResolved;
  const canClose = phase === "buzzInPhase" || phase === "moderatorResolution";

  /**
   * Everyone who can take the next face-off attempt: the side the pass has
   * reached, every member of it — sides alternate until somebody lands
   * one, so nobody is used up. Before the first miss the pass sits with
   * nobody in particular, so the whole room is eligible and the buzz
   * order decides. The engine preselects whose turn it is.
   */
  const faceoffCandidates = players
    .filter((player) => player.role === "player")
    .filter(
      (player) => question.faceoffTeamId === null || player.teamId === question.faceoffTeamId,
    );

  /** A steal is the other side's, so only they can be nominated for it. */
  const stealCandidates = players
    .filter((player) => player.role === "player")
    .filter((player) => question.stealTeamId === null || player.teamId === question.stealTeamId);

  const currentAnswerer = players.find(
    (player) => player.playerId === question.currentAnswererPlayerId,
  );

  function teamNameFor(teamId: string | null): string | null {
    return teams.find((team) => team.teamId === teamId)?.teamName ?? null;
  }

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
      buzzerQueue={buzzerQueue}
    >
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="surface"
        style={{ padding: "1.5rem", display: "grid", gap: "1.25rem" }}
      >
        <p className="text-mono" style={{ fontSize: "0.75rem", margin: 0, opacity: 0.7 }}>
          {t("game.questionCounter", {
            current: String(question.questionNumber),
            total: String(question.totalQuestions),
          })}
        </p>

        <RoundSwitcher />

        {/* While the question passes between the teams, whose turn it is
            beats who buzzed first; once it is decided the panel below says
            who answers, so the banner steps aside. */}
        {canResolveFaceoff && (
          <CurrentResponderBanner
            buzzerQueue={buzzerQueue}
            {...(currentAnswerer === undefined
              ? {}
              : {
                  responder: {
                    playerId: currentAnswerer.playerId,
                    playerDisplayName: currentAnswerer.displayName,
                  },
                })}
          />
        )}

        {canResolveFaceoff && (
          <div style={{ display: "grid", gap: "0.4rem" }}>
            <span className="text-mono" style={{ fontSize: "0.75rem", opacity: 0.7 }}>
              {question.faceoffTeamId === null
                ? t("familiada.faceoffOpen")
                : question.faceoffLeadingAnswerIndex !== null
                  ? t("familiada.faceoffMustBeat", {
                      team: teamNameFor(question.faceoffTeamId) ?? "—",
                      answer: answerLabelFor(question.faceoffLeadingAnswerIndex),
                    })
                  : t("familiada.faceoffPassedTo", {
                      team: teamNameFor(question.faceoffTeamId) ?? "—",
                    })}
            </span>

            {faceoffCandidates.length === 0 && (
              <p className="text-muted" style={{ fontSize: "0.85rem", margin: 0 }}>
                {t("familiada.faceoffExhausted")}
              </p>
            )}

            {/*
              Both halves of the face-off pick from one list: before the
              first miss the buzz order decides, and after it the pass
              does. Buzz ranks stay on the entries that have one so the
              moderator can still see who was first.
            */}
            {faceoffCandidates.map((player) => {
              const buzzRank = buzzerQueue.find(
                (entry) => entry.playerId === player.playerId,
              )?.arrivalRank;

              return (
                <button
                  key={player.playerId}
                  type="button"
                  onClick={() => setSelectedPlayerId(player.playerId)}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    padding: "0.5rem 0.8rem",
                    borderRadius: "8px",
                    border: `1px solid ${selectedPlayerId === player.playerId ? "var(--theme-accent)" : "var(--theme-ink-muted)"}`,
                    background:
                      selectedPlayerId === player.playerId ? "var(--theme-surface)" : "transparent",
                    color: "var(--theme-ink)",
                    cursor: "pointer",
                    textAlign: "left",
                  }}
                >
                  <span>
                    {buzzRank === undefined ? "" : `#${buzzRank} `}
                    {player.displayName}
                  </span>
                  <span className="text-mono" style={{ opacity: 0.6, fontSize: "0.75rem" }}>
                    {teamNameFor(player.teamId) ?? ""}
                  </span>
                </button>
              );
            })}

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

        {question.isOpponentConferring && (
          <p
            className="text-mono"
            style={{ margin: 0, fontSize: "0.8rem", color: "var(--theme-accent)" }}
          >
            {t("familiada.opponentConferring")}
          </p>
        )}

        {canControl && (
          <div style={{ display: "grid", gap: "0.4rem" }}>
            <span className="text-mono" style={{ fontSize: "0.75rem", opacity: 0.7 }}>
              {currentAnswerer === undefined
                ? t("familiada.revealOrStrike")
                : t("familiada.answeringNow", { name: currentAnswerer.displayName })}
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
              {stealCandidates.map((player) => (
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

        {/*
          Once the pot is paid the question is over as a contest, and all
          that is left is showing the room the answers nobody reached.
        */}
        {question.isResolved && hiddenIndices.length > 0 && (
          <PrimaryButton onClick={() => void handleRevealRemaining()} disabled={isBusy}>
            {t("familiada.revealRemaining")}
          </PrimaryButton>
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
