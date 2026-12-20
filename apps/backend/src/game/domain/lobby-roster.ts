import { randomUUID } from "node:crypto";
import type {
  LobbyPlayer,
  LobbyState,
  LobbyTeam,
  PlayerRole,
  SessionStatus,
} from "@quiz-game/contracts";

export type PlayerId = string;
export type TeamId = string;

interface PlayerRecord {
  readonly playerId: PlayerId;
  displayName: string;
  readonly role: PlayerRole;
  teamId: TeamId | null;
  connectionState: "connected" | "disconnected";
}

function normalizeDisplayName(displayName: string): string {
  return displayName.trim().replace(/\s+/g, " ").toLocaleLowerCase();
}

export class UnknownPlayerError extends Error {
  public constructor(playerId: PlayerId) {
    super(`No player "${playerId}" in this session's roster.`);
  }
}

export class UnknownTeamError extends Error {
  public constructor(teamId: TeamId) {
    super(`No team "${teamId}" in this session's roster.`);
  }
}

/**
 * The lobby half of the Session Lifecycle Manager component
 * (docs/c4/03-components-game-engine.md): tracks who has joined, their
 * role, and team assignment, from session creation through
 * docs/00-assumptions.md §3.2's lobby phase. Deliberately holds no game
 * logic — that stays in QuestionStateMachine/BuzzerQueue.
 */
export class LobbyRoster {
  private readonly playersById = new Map<PlayerId, PlayerRecord>();
  private readonly teamsById = new Map<TeamId, string>();
  private currentStatus: SessionStatus = "lobby";

  public get status(): SessionStatus {
    return this.currentStatus;
  }

  public get playerCount(): number {
    return this.playersById.size;
  }

  public addPlayer(playerId: PlayerId, displayName: string, role: PlayerRole): void {
    this.playersById.set(playerId, {
      playerId,
      displayName,
      role,
      teamId: null,
      connectionState: "connected",
    });
  }

  /**
   * Whether anyone in the session already goes by this name. Case and
   * spacing are ignored, so "Ola", "ola" and " OLA " all count as the
   * same name: on a scoreboard they would be just as hard to tell apart.
   */
  public hasDisplayName(displayName: string): boolean {
    const wanted = normalizeDisplayName(displayName);
    return Array.from(this.playersById.values()).some(
      (player) => normalizeDisplayName(player.displayName) === wanted,
    );
  }

  public removePlayer(playerId: PlayerId): void {
    if (!this.playersById.delete(playerId)) {
      throw new UnknownPlayerError(playerId);
    }
  }

  public isModerator(playerId: PlayerId): boolean {
    return this.playersById.get(playerId)?.role === "moderator";
  }

  public hasPlayer(playerId: PlayerId): boolean {
    return this.playersById.has(playerId);
  }

  public getPlayer(playerId: PlayerId): LobbyPlayer | undefined {
    const record = this.playersById.get(playerId);

    if (record === undefined) {
      return undefined;
    }

    return {
      playerId: record.playerId,
      displayName: record.displayName,
      role: record.role,
      teamId: record.teamId,
      connectionState: record.connectionState,
    };
  }

  public setPlayerConnectionState(
    playerId: PlayerId,
    connectionState: "connected" | "disconnected",
  ): void {
    const player = this.playersById.get(playerId);

    if (player === undefined) {
      throw new UnknownPlayerError(playerId);
    }

    player.connectionState = connectionState;
  }

  public createTeam(teamName: string): LobbyTeam {
    const teamId = randomUUID();
    this.teamsById.set(teamId, teamName);
    return { teamId, teamName };
  }

  public assignPlayerTeam(playerId: PlayerId, teamId: TeamId | null): void {
    const player = this.playersById.get(playerId);

    if (player === undefined) {
      throw new UnknownPlayerError(playerId);
    }

    if (teamId !== null && !this.teamsById.has(teamId)) {
      throw new UnknownTeamError(teamId);
    }

    player.teamId = teamId;
  }

  public startGame(): void {
    this.currentStatus = "active";
  }

  public teamIdForPlayer(playerId: PlayerId): TeamId | null {
    return this.playersById.get(playerId)?.teamId ?? null;
  }

  public memberIdsOfTeam(teamId: TeamId): ReadonlyArray<PlayerId> {
    return Array.from(this.playersById.values())
      .filter((player) => player.teamId === teamId)
      .map((player) => player.playerId);
  }

  /**
   * Rebuilds a roster saved with toLobbyState. Everyone comes back as
   * disconnected: after a restart nobody's socket is attached until they
   * rejoin, which their browser does by itself as soon as it reconnects.
   */
  public static fromLobbyState(state: LobbyState): LobbyRoster {
    const roster = new LobbyRoster();
    roster.currentStatus = state.status;
    for (const team of state.teams) {
      roster.teamsById.set(team.teamId, team.teamName);
    }
    for (const player of state.players) {
      roster.playersById.set(player.playerId, { ...player, connectionState: "disconnected" });
    }
    return roster;
  }

  public toLobbyState(sessionCode: string): LobbyState {
    const players: LobbyPlayer[] = Array.from(this.playersById.values()).map((player) => ({
      playerId: player.playerId,
      displayName: player.displayName,
      role: player.role,
      teamId: player.teamId,
      connectionState: player.connectionState,
    }));

    const teams: LobbyTeam[] = Array.from(this.teamsById.entries()).map(([teamId, teamName]) => ({
      teamId,
      teamName,
    }));

    return { sessionCode, status: this.currentStatus, players, teams };
  }
}
