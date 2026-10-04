import { useEffect, useRef, useState, type ReactNode } from "react";
import type { BuzzerEntry, LobbyPlayer, LobbyTeam } from "@quiz-game/contracts";
import { MAX_FAMILIADA_STRIKES } from "@quiz-game/contracts";
import type {
  FamiliadaQuestion,
  PlayerScore,
  TeamScore,
} from "../../../../shared/stores/game-session-store.js";
import { useTranslation } from "../../../../i18n/i18n-context.js";
import { useAudioPlayer } from "../../../../shared/audio/audio-context.js";
import { FamiliadaBoard } from "./FamiliadaBoard.js";
import { FAMILIADA_STAGE_STYLES } from "./familiada-stage-styles.js";

/**
 * The Familiada set, as its own screen rather than as a theme.
 *
 * Every other mode renders inside the active theme's palette, which is
 * the right default — a theme is meant to restyle the whole app. This
 * one show is the exception: its board is the format. A "Familiada
 * theme" could only ever approximate it from the outside, because the
 * thing being imitated is a specific physical display with its own
 * geometry, not a colour scheme. So the mode puts the whole page onto its
 * own palette while it runs (familiada-stage-theme.ts) and the set reads
 * those tokens, which is what keeps the board and the page's buttons
 * from drifting apart.
 *
 * The moderator's controls and the player's buzzer are passed in as
 * children and sit below the set, so both sides look at the same board.
 */
export function FamiliadaStage({
  question,
  players,
  teams,
  playerScores,
  teamScores,
  buzzerQueue,
  children,
}: {
  readonly question: FamiliadaQuestion;
  readonly players: ReadonlyArray<LobbyPlayer>;
  readonly teams: ReadonlyArray<LobbyTeam>;
  readonly playerScores: ReadonlyArray<PlayerScore>;
  readonly teamScores: ReadonlyArray<TeamScore>;
  readonly buzzerQueue: ReadonlyArray<BuzzerEntry>;
  readonly children?: ReactNode;
}): JSX.Element {
  const { t } = useTranslation();
  const strikeFlashKey = useStrikeFlash(question);
  useQuestionIntroSound(question);
  const podiums = buildPodiums({ players, teams, playerScores, teamScores });
  /*
   * On the set the room is told which team is answering, never which
   * person: the duel is between families, and naming the individual on
   * the big screen puts one player on the spot in front of everyone. The
   * moderator still sees the name in their own panel. Before anyone has
   * been judged the turn is whoever buzzed first.
   */
  const answererId = question.currentAnswererPlayerId ?? buzzerQueue[0]?.playerId ?? null;
  const answeringTeamId = players.find((player) => player.playerId === answererId)?.teamId ?? null;
  const answeringTeamName = teams.find((team) => team.teamId === answeringTeamId)?.teamName;
  const turnNotice = question.isOpponentConferring
    ? t("familiada.opponentConferring")
    : answeringTeamName === undefined || question.isResolved
      ? null
      : t("familiada.teamAnswering", { team: answeringTeamName });

  return (
    <div className="fam-stage">
      <style>{FAMILIADA_STAGE_STYLES}</style>

      {/* The set's lit walls — blue on one side, red on the other. */}
      <div className="fam-walls" aria-hidden="true" />

      <div className="fam-set">
        <div className="fam-strip fam-strip--prompt">
          <span className="fam-glow">
            <span className="fam-dots">{question.prompt}</span>
          </span>
        </div>

        {/*
          Whose turn it is, on the set rather than only in the moderator's
          panel. Familiada is a duel: the room has to know who is on the
          spot and when the other side has been handed its moment.
        */}
        {turnNotice !== null && (
          <div className="fam-strip fam-strip--turn">
            <span className="fam-glow">
              <span className="fam-dots">{turnNotice}</span>
            </span>
          </div>
        )}

        {/* The strike lamps flank the board, one tower each side, as on the set. */}
        <div className="fam-board-row">
          <StrikeTower {...towerStateFor(question, teams, "left")} />
          <FamiliadaBoard question={question} />
          <StrikeTower {...towerStateFor(question, teams, "right")} />
        </div>

        {podiums.length > 0 && (
          <div className="fam-podium-row">
            {podiums.map((podium) => (
              <div key={podium.id} className="fam-podium">
                <span className="fam-podium__name">{podium.name}</span>
                <span className="fam-glow fam-podium__score">
                  <span className="fam-dots">{podium.total}</span>
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/*
        A strike is announced, not noted. Keying the overlay on the strike
        count remounts it on each new one, which is what replays the
        animation — re-rendering an element that is already on screen
        would not.
      */}
      {strikeFlashKey !== null && (
        <div key={strikeFlashKey} className="fam-strike-flash" aria-hidden="true">
          <span>✕</span>
        </div>
      )}

      {children !== undefined && <div className="fam-controls">{children}</div>}
    </div>
  );
}

type TowerSide = "left" | "right";

interface TowerState {
  readonly lit: number;
  readonly isStealMiss: boolean;
}

/**
 * Each tower belongs to one team — the first team on the roster on the
 * left, the second on the right — and only lights for that team's own
 * misses, as on the set. The team working the board collects its X's one
 * at a time; the other side gets a single attempt, so its miss is one big
 * X across all three lamps at once rather than a count.
 *
 * Without teams there is still a side holding the board and a side trying
 * to steal it, so the board-holder takes the left tower and the stealer
 * the right.
 */
function towerStateFor(
  question: FamiliadaQuestion,
  teams: ReadonlyArray<LobbyTeam>,
  side: TowerSide,
): TowerState {
  const teamIdOnSide = teams[side === "left" ? 0 : 1]?.teamId ?? null;
  const holdsBoard =
    teams.length === 0 ? side === "left" : teamIdOnSide === question.controllingTeamId;
  const isStealer = teams.length === 0 ? side === "right" : teamIdOnSide === question.stealTeamId;

  return {
    lit: holdsBoard && question.controllingPlayerId !== null ? question.strikes : 0,
    isStealMiss: isStealer && question.stealOutcome === "missed",
  };
}

function StrikeTower({ lit, isStealMiss }: TowerState): JSX.Element {
  return (
    <div className="fam-strike-tower" aria-hidden="true">
      {isStealMiss ? (
        <span className="fam-strike fam-strike--lit fam-strike--big">
          <span className="fam-glow">
            <span className="fam-dots">X</span>
          </span>
        </span>
      ) : (
        Array.from({ length: MAX_FAMILIADA_STRIKES }, (_unused, index) => (
          <span key={index} className={`fam-strike${index < lit ? " fam-strike--lit" : ""}`}>
            <span className="fam-glow">
              <span className="fam-dots">X</span>
            </span>
          </span>
        ))
      )}
    </div>
  );
}

/** Question numbers are 1-based, so the opening question is the one that gets the title music. */
const FIRST_QUESTION_NUMBER = 1;

interface Podium {
  readonly id: string;
  readonly name: string;
  readonly total: number;
}

/** Teams if the session has them, otherwise the players themselves — the show has two sides either way. */
function buildPodiums({
  players,
  teams,
  playerScores,
  teamScores,
}: {
  readonly players: ReadonlyArray<LobbyPlayer>;
  readonly teams: ReadonlyArray<LobbyTeam>;
  readonly playerScores: ReadonlyArray<PlayerScore>;
  readonly teamScores: ReadonlyArray<TeamScore>;
}): ReadonlyArray<Podium> {
  if (teams.length > 0) {
    return teams.map((team) => {
      const score = teamScores.find((entry) => entry.teamId === team.teamId);

      return {
        id: team.teamId,
        name: team.teamName,
        total: (score?.systemPoints ?? 0) + (score?.manualPoints ?? 0),
      };
    });
  }

  return players.map((player) => {
    const score = playerScores.find((entry) => entry.playerId === player.playerId);

    return {
      id: player.playerId,
      name: player.displayName,
      total: (score?.systemPoints ?? 0) + (score?.manualPoints ?? 0),
    };
  });
}

/**
 * A key that changes on each new strike, or null when none has happened
 * on this question yet. Comparing against the previous count is what
 * keeps a reconnect quiet: someone rejoining a question that already has
 * two strikes should see the board as it stands, not have both announced
 * at them.
 */
function useStrikeFlash(question: FamiliadaQuestion): string | null {
  const [flashKey, setFlashKey] = useState<string | null>(null);
  const seenRef = useRef<{ questionId: string; wrongAnswerCount: number } | null>(null);
  const audioPlayer = useAudioPlayer();

  useEffect(() => {
    const seen = seenRef.current;
    seenRef.current = {
      questionId: question.questionId,
      wrongAnswerCount: question.wrongAnswerCount,
    };

    if (seen === null || seen.questionId !== question.questionId) {
      setFlashKey(null);
      return;
    }

    // Every miss is announced — a face-off miss and a missed steal as
    // much as a strike — even though only strikes are counted on the
    // board. The server counts them all, so none is missed here.
    if (question.wrongAnswerCount > seen.wrongAnswerCount) {
      setFlashKey(`${question.questionId}:${question.wrongAnswerCount}`);
      audioPlayer.play("wrongAnswer");
    }
  }, [question.questionId, question.wrongAnswerCount, audioPlayer]);

  return flashKey;
}

/**
 * The sting that opens a question: the long title music before the first
 * one, the short one before each of the rest.
 *
 * On a fresh mount it only plays if the board is untouched. Mounting is
 * not the same as the question starting — someone reconnecting, or just
 * switching to the game tab, mounts this in the middle of a question, and
 * announcing it at them then would be announcing something that already
 * happened.
 */
function useQuestionIntroSound(question: FamiliadaQuestion): void {
  const seenQuestionIdRef = useRef<string | null>(null);
  const audioPlayer = useAudioPlayer();

  useEffect(() => {
    const seenQuestionId = seenQuestionIdRef.current;

    if (seenQuestionId === question.questionId) {
      return;
    }

    const isFirstMount = seenQuestionId === null;
    seenQuestionIdRef.current = question.questionId;

    const isUntouched =
      question.revealedAnswers.length === 0 &&
      question.strikes === 0 &&
      question.controllingPlayerId === null;

    if (isFirstMount && !isUntouched) {
      return;
    }

    audioPlayer.play(
      question.questionNumber === FIRST_QUESTION_NUMBER ? "gameIntro" : "questionIntro",
    );
  }, [
    question.questionId,
    question.questionNumber,
    question.revealedAnswers.length,
    question.strikes,
    question.controllingPlayerId,
    audioPlayer,
  ]);
}
