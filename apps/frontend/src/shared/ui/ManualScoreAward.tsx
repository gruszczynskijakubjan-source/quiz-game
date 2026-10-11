import { useState, type CSSProperties } from "react";
import type { LobbyPlayer } from "@quiz-game/contracts";
import { overrideScore } from "../realtime/realtime-client.js";
import { useRealtimeSocket } from "../realtime/realtime-socket-context.js";
import { PrimaryButton } from "./PrimaryButton.js";
import { useTranslation } from "../../i18n/i18n-context.js";

const DEFAULT_AWARD_POINTS = 1;

/**
 * The moderator's manual-points control from docs/00-assumptions.md §3.4's
 * custom competition ("the app only provides an interface to enter points
 * per player/team at the moderator's discretion") — always available,
 * independent of question phase, since a physical/custom competition isn't
 * tracked by the question state machine at all.
 */
export function ManualScoreAward({
  players: everyone,
}: {
  readonly players: ReadonlyArray<LobbyPlayer>;
}): JSX.Element {
  // Points go to players only, never to the moderator or an observer.
  const players = everyone.filter((player) => player.role === "player");
  const [selectedPlayerId, setSelectedPlayerId] = useState(players[0]?.playerId ?? "");
  const [points, setPoints] = useState(DEFAULT_AWARD_POINTS);
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const socket = useRealtimeSocket();
  const { t } = useTranslation();

  async function handleAward(): Promise<void> {
    if (socket === null || selectedPlayerId.length === 0 || points === 0) {
      return;
    }

    setIsBusy(true);
    const result = await overrideScore(socket, { playerId: selectedPlayerId, deltaPoints: points });
    setIsBusy(false);

    if (!result.ok) {
      setError(result.message);
      return;
    }

    setError(null);
  }

  if (players.length === 0) {
    return <></>;
  }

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
        {t("manualScore.title")}
      </h3>
      <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", alignItems: "center" }}>
        <select
          value={selectedPlayerId}
          onChange={(event) => setSelectedPlayerId(event.target.value)}
          style={selectStyle}
        >
          {players.map((player) => (
            <option key={player.playerId} value={player.playerId}>
              {player.displayName}
            </option>
          ))}
        </select>
        <input
          type="number"
          value={points}
          onChange={(event) => setPoints(event.target.valueAsNumber || 0)}
          style={{ ...selectStyle, width: "5rem" }}
        />
        <PrimaryButton onClick={() => void handleAward()} disabled={isBusy}>
          {t("manualScore.award")}
        </PrimaryButton>
      </div>
      {error !== null && <p style={{ color: "#e2504f", fontSize: "0.8rem", margin: 0 }}>{error}</p>}
    </div>
  );
}

const selectStyle: CSSProperties = {
  padding: "0.4rem 0.6rem",
  borderRadius: "8px",
  border: "1px solid var(--theme-ink-muted)",
  background: "transparent",
  color: "var(--theme-ink)",
};
