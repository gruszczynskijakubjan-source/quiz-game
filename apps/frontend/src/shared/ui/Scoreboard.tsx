import { motion } from "framer-motion";
import type { LobbyPlayer, LobbyTeam } from "@quiz-game/contracts";
import type { PlayerScore, TeamScore } from "../stores/game-session-store.js";
import { useTranslation } from "../../i18n/i18n-context.js";

const SCORE_POP_START_SCALE = 1.5;
const SCORE_POP_DURATION_SECONDS = 0.4;

/**
 * Shows both breakdowns at once — per docs/00-assumptions.md §3.3, a
 * player's manually-awarded points stay visible as their own line even
 * though they also roll up into their team's total, so "per team and per
 * player" is a single view, not two screens to flip between.
 */
export function Scoreboard({
  players,
  teams,
  playerScores,
  teamScores,
}: {
  readonly players: ReadonlyArray<LobbyPlayer>;
  readonly teams: ReadonlyArray<LobbyTeam>;
  readonly playerScores: ReadonlyArray<PlayerScore>;
  readonly teamScores: ReadonlyArray<TeamScore>;
}): JSX.Element {
  // Only the people playing: the moderator and observers (the viewer
  // screen among them) never score.
  const playing = players.filter((player) => player.role === "player");
  const unassignedPlayers = playing.filter((player) => player.teamId === null);
  const { t } = useTranslation();

  return (
    <div style={{ display: "grid", gap: "0.75rem" }}>
      <h3 className="text-mono" style={{ fontSize: "0.75rem", margin: 0, opacity: 0.7 }}>
        {t("scoreboard.title")}
      </h3>

      {teams.map((team) => {
        const teamScore = teamScores.find((entry) => entry.teamId === team.teamId);
        const teamTotal = (teamScore?.systemPoints ?? 0) + (teamScore?.manualPoints ?? 0);
        const members = playing.filter((player) => player.teamId === team.teamId);

        return (
          <div key={team.teamId} style={{ display: "grid", gap: "0.25rem" }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 600 }}>
              <span>{team.teamName}</span>
              <ScorePop total={teamTotal} />
            </div>
            {members.map((member) => (
              <PlayerScoreRow
                key={member.playerId}
                player={member}
                score={playerScores.find((entry) => entry.playerId === member.playerId)}
                indented
              />
            ))}
          </div>
        );
      })}

      {unassignedPlayers.length > 0 && (
        <div style={{ display: "grid", gap: "0.25rem" }}>
          {teams.length > 0 && (
            <span className="text-mono text-muted" style={{ fontSize: "0.7rem" }}>
              {t("scoreboard.noTeam")}
            </span>
          )}
          {unassignedPlayers.map((player) => (
            <PlayerScoreRow
              key={player.playerId}
              player={player}
              score={playerScores.find((entry) => entry.playerId === player.playerId)}
              indented={false}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function PlayerScoreRow({
  player,
  score,
  indented,
}: {
  readonly player: LobbyPlayer;
  readonly score: PlayerScore | undefined;
  readonly indented: boolean;
}): JSX.Element {
  const systemPoints = score?.systemPoints ?? 0;
  const manualPoints = score?.manualPoints ?? 0;
  const { t } = useTranslation();

  return (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        fontSize: "0.85rem",
        paddingLeft: indented ? "1rem" : 0,
        color: "var(--theme-ink-muted)",
      }}
    >
      <span>{player.displayName}</span>
      <span className="text-mono">
        <ScorePop total={systemPoints + manualPoints} endColor="var(--theme-ink-muted)" />
        {manualPoints !== 0 && (
          <span style={{ opacity: 0.6 }}>
            {" "}
            ({manualPoints > 0 ? "+" : ""}
            {manualPoints} {t("scoreboard.manual")})
          </span>
        )}
      </span>
    </div>
  );
}

/** Pops and briefly flashes the theme accent color whenever `total` changes — the "more dynamic" scoring feedback every mode's Scoreboard gets for free. */
function ScorePop({
  total,
  endColor = "var(--theme-ink)",
}: {
  readonly total: number;
  readonly endColor?: string;
}): JSX.Element {
  return (
    <motion.span
      key={total}
      className="text-mono"
      initial={{ scale: SCORE_POP_START_SCALE, color: "var(--theme-accent)" }}
      animate={{ scale: 1, color: endColor }}
      transition={{ duration: SCORE_POP_DURATION_SECONDS }}
      style={{ display: "inline-block" }}
    >
      {total}
    </motion.span>
  );
}
