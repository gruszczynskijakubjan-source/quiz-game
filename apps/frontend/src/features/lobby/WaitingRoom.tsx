import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { LobbyPlayer, LobbyTeam } from "@quiz-game/contracts";
import {
  assignTeam,
  createTeam,
  kickPlayer,
  leaveSession,
  startGame,
} from "../../shared/realtime/realtime-client.js";
import { useRealtimeSocket } from "../../shared/realtime/realtime-socket-context.js";
import { useGameSessionStore } from "../../shared/stores/game-session-store.js";
import { JoinQrCode } from "../../shared/ui/JoinQrCode.js";
import { PrimaryButton } from "../../shared/ui/PrimaryButton.js";
import { ModeratorSecretCard } from "../../shared/ui/ModeratorSecret.js";
import { TimerSettingsPanel } from "../../shared/ui/TimerSettingsPanel.js";
import { useTranslation } from "../../i18n/i18n-context.js";

const NO_TEAM_GROUP_KEY = "unassigned";

/**
 * The lobby waiting room from docs/00-assumptions.md §3.2: the game cannot
 * start until the moderator says so — players just watch the roster fill in
 * and wait, the moderator gets team management plus the Start game control.
 */
export function WaitingRoom(): JSX.Element {
  const sessionCode = useGameSessionStore((state) => state.sessionCode);
  const players = useGameSessionStore((state) => state.players);
  const teams = useGameSessionStore((state) => state.teams);
  const localIdentity = useGameSessionStore((state) => state.localIdentity);
  const isTestSession = useGameSessionStore((state) => state.isTestSession);
  const isGameRunning = useGameSessionStore((state) => state.sessionStatus === "active");
  const socket = useRealtimeSocket();
  const { t } = useTranslation();

  const leaveCurrentSession = useGameSessionStore((state) => state.leaveSession);
  const isModerator = localIdentity?.role === "moderator";
  const playersByTeam = groupPlayersByTeam(players, teams);

  async function handleStartNewGame(): Promise<void> {
    if (socket !== null) {
      await leaveSession(socket);
    }
    leaveCurrentSession();
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      style={{
        maxWidth: "34rem",
        margin: "3rem auto",
        padding: "0 1.5rem",
        display: "grid",
        gap: "1.5rem",
      }}
    >
      <div
        className="surface"
        style={{ padding: "1.5rem", textAlign: "center", display: "grid", gap: "0.4rem" }}
      >
        <span className="text-mono text-muted" style={{ fontSize: "0.7rem" }}>
          {t("waitingRoom.sessionCode")}
        </span>
        <span className="text-display" style={{ fontSize: "2.2rem", letterSpacing: "0.2em" }}>
          {sessionCode}
        </span>
        <span className="text-muted" style={{ fontSize: "0.8rem" }}>
          {t("waitingRoom.shareHint")}
        </span>
        {sessionCode !== null && (
          <div style={{ display: "grid", gap: "0.3rem", justifyItems: "center" }}>
            <JoinQrCode sessionCode={sessionCode} />
            <span className="text-mono text-muted" style={{ fontSize: "0.65rem" }}>
              {t("waitingRoom.scanToJoin")}
            </span>
          </div>
        )}
        <button
          type="button"
          onClick={() => void handleStartNewGame()}
          className="text-mono"
          style={{
            justifySelf: "center",
            marginTop: "0.4rem",
            padding: "0.3rem 0.8rem",
            borderRadius: "999px",
            border: "1px solid var(--theme-ink-muted)",
            background: "transparent",
            color: "var(--theme-ink-muted)",
            fontSize: "0.7rem",
            cursor: "pointer",
          }}
        >
          {t("waitingRoom.startNewGame")}
        </button>
      </div>

      <div style={{ display: "grid", gap: "0.75rem" }}>
        {teams.map((team) => (
          <TeamGroup
            key={team.teamId}
            team={team}
            players={playersByTeam.get(team.teamId) ?? []}
            isModerator={isModerator}
            socket={socket}
          />
        ))}
        <TeamGroup
          team={null}
          players={playersByTeam.get(NO_TEAM_GROUP_KEY) ?? []}
          isModerator={isModerator}
          socket={socket}
        />
      </div>

      {isModerator ? (
        <ModeratorControls
          sessionHasPlayers={players.length > 1}
          canStartSolo={isTestSession}
          isGameRunning={isGameRunning}
        />
      ) : (
        <p className="text-muted" style={{ textAlign: "center", fontSize: "0.85rem" }}>
          {isGameRunning ? t("waitingRoom.gameInProgress") : t("waitingRoom.waitingForHost")}
        </p>
      )}
    </motion.div>
  );
}

function groupPlayersByTeam(
  players: ReadonlyArray<LobbyPlayer>,
  teams: ReadonlyArray<LobbyTeam>,
): Map<string, LobbyPlayer[]> {
  const groups = new Map<string, LobbyPlayer[]>(teams.map((team) => [team.teamId, []]));
  groups.set(NO_TEAM_GROUP_KEY, []);

  for (const player of players) {
    const key = player.teamId ?? NO_TEAM_GROUP_KEY;
    const group = groups.get(key);

    if (group !== undefined) {
      group.push(player);
    }
  }

  return groups;
}

function TeamGroup({
  team,
  players,
  isModerator,
  socket,
}: {
  readonly team: LobbyTeam | null;
  readonly players: ReadonlyArray<LobbyPlayer>;
  readonly isModerator: boolean;
  readonly socket: ReturnType<typeof useRealtimeSocket>;
}): JSX.Element {
  const teams = useGameSessionStore((state) => state.teams);
  const { t } = useTranslation();

  function handleReassign(playerId: string, teamId: string): void {
    if (socket === null) {
      return;
    }
    void assignTeam(socket, { playerId, teamId: teamId.length === 0 ? null : teamId });
  }

  function handleKick(player: LobbyPlayer): void {
    if (
      socket === null ||
      !window.confirm(t("waitingRoom.kickConfirm", { name: player.displayName }))
    ) {
      return;
    }
    void kickPlayer(socket, { playerId: player.playerId });
  }

  return (
    <div className="surface" style={{ padding: "1rem" }}>
      <h3 className="text-mono" style={{ fontSize: "0.75rem", margin: "0 0 0.6rem", opacity: 0.7 }}>
        {team === null ? t("waitingRoom.noTeam") : team.teamName} · {players.length}
      </h3>
      {players.length === 0 && (
        <p className="text-muted" style={{ fontSize: "0.8rem", margin: 0 }}>
          {t("waitingRoom.nobodyHere")}
        </p>
      )}
      <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: "0.4rem" }}>
        <AnimatePresence initial={false}>
          {players.map((player) => (
            <motion.li
              key={player.playerId}
              layout
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0 }}
              style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}
            >
              <ConnectionDot connected={player.connectionState === "connected"} />
              <span style={{ flex: 1 }}>
                {player.displayName}
                {player.role === "moderator" && (
                  <span
                    className="text-mono"
                    style={{ fontSize: "0.65rem", opacity: 0.6, marginLeft: "0.4rem" }}
                  >
                    {t("waitingRoom.host")}
                  </span>
                )}
              </span>
              {isModerator && player.role !== "moderator" && (
                <select
                  value={player.teamId ?? ""}
                  onChange={(event) => handleReassign(player.playerId, event.target.value)}
                  className="ui-field ui-field--compact"
                >
                  <option value="">{t("waitingRoom.noTeam")}</option>
                  {teams.map((option) => (
                    <option key={option.teamId} value={option.teamId}>
                      {option.teamName}
                    </option>
                  ))}
                </select>
              )}
              {isModerator && player.role !== "moderator" && (
                <button
                  type="button"
                  onClick={() => handleKick(player)}
                  title={t("waitingRoom.kick")}
                  className="text-mono"
                  style={{
                    padding: "0.25rem 0.55rem",
                    borderRadius: "8px",
                    border: "1px solid #e2504f",
                    background: "transparent",
                    color: "#e2504f",
                    fontSize: "0.7rem",
                    cursor: "pointer",
                  }}
                >
                  {t("waitingRoom.kick")}
                </button>
              )}
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
    </div>
  );
}

function ConnectionDot({ connected }: { readonly connected: boolean }): JSX.Element {
  return (
    <span
      aria-label={connected ? "Connected" : "Disconnected"}
      style={{
        width: "0.5rem",
        height: "0.5rem",
        borderRadius: "50%",
        background: connected ? "var(--theme-accent)" : "var(--theme-ink-muted)",
        flex: "none",
      }}
    />
  );
}

function ModeratorControls({
  sessionHasPlayers,
  canStartSolo,
  isGameRunning,
}: {
  readonly sessionHasPlayers: boolean;
  /** Once the game is on, the lobby tab is only for teams and removals — starting it again would restart the round. */
  readonly isGameRunning: boolean;
  /** Set by Test Mode (game-session-store's isTestSession) — lets the moderator click "Start game" alone to preview every feature without needing a second real player. */
  readonly canStartSolo: boolean;
}): JSX.Element {
  const [teamName, setTeamName] = useState("");
  const [isStarting, setIsStarting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const socket = useRealtimeSocket();
  const { t } = useTranslation();

  async function handleCreateTeam(): Promise<void> {
    const trimmedName = teamName.trim();

    if (trimmedName.length === 0 || socket === null) {
      return;
    }

    const result = await createTeam(socket, { teamName: trimmedName });

    if (!result.ok) {
      setError(result.message);
      return;
    }

    setError(null);
    setTeamName("");
  }

  async function handleStartGame(): Promise<void> {
    if (socket === null) {
      return;
    }

    setIsStarting(true);
    const result = await startGame(socket);
    setIsStarting(false);

    if (!result.ok) {
      setError(result.message);
    }
  }

  return (
    <div className="surface" style={{ padding: "1rem", display: "grid", gap: "0.75rem" }}>
      <h3 className="text-mono" style={{ fontSize: "0.75rem", margin: 0, opacity: 0.7 }}>
        {t("waitingRoom.hostControls")}
      </h3>
      <ModeratorSecretCard />
      <div style={{ display: "flex", gap: "0.5rem" }}>
        <input
          value={teamName}
          onChange={(event) => setTeamName(event.target.value)}
          placeholder={t("waitingRoom.newTeamPlaceholder")}
          className="ui-field"
          style={{ flex: 1 }}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              void handleCreateTeam();
            }
          }}
        />
        <PrimaryButton onClick={() => void handleCreateTeam()}>
          {t("waitingRoom.addTeam")}
        </PrimaryButton>
      </div>

      {error !== null && <p style={{ color: "#e2504f", fontSize: "0.8rem", margin: 0 }}>{error}</p>}

      {isGameRunning ? (
        <p className="text-muted" style={{ fontSize: "0.85rem", margin: 0 }}>
          {t("waitingRoom.gameInProgress")}
        </p>
      ) : (
        <>
          <TimerSettingsPanel />

          <PrimaryButton
            onClick={() => void handleStartGame()}
            disabled={isStarting || !(sessionHasPlayers || canStartSolo)}
          >
            {sessionHasPlayers || canStartSolo
              ? t("waitingRoom.startGame")
              : t("waitingRoom.waitingForPlayers")}
          </PrimaryButton>
        </>
      )}
    </div>
  );
}
