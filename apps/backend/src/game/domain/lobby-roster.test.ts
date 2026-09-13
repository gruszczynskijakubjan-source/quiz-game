import { describe, expect, it } from "vitest";
import { LobbyRoster, UnknownPlayerError, UnknownTeamError } from "./lobby-roster.js";

describe("LobbyRoster", () => {
  it("starts in the lobby status with no players", () => {
    const roster = new LobbyRoster();

    expect(roster.status).toBe("lobby");
    expect(roster.playerCount).toBe(0);
  });

  it("adds a player as connected with no team", () => {
    const roster = new LobbyRoster();

    roster.addPlayer("player-1", "Marta", "moderator");

    const state = roster.toLobbyState("R78Z");
    expect(state.players).toEqual([
      {
        playerId: "player-1",
        displayName: "Marta",
        role: "moderator",
        teamId: null,
        connectionState: "connected",
      },
    ]);
  });

  it("recognizes the moderator by role", () => {
    const roster = new LobbyRoster();
    roster.addPlayer("player-1", "Marta", "moderator");
    roster.addPlayer("player-2", "Kuba", "player");

    expect(roster.isModerator("player-1")).toBe(true);
    expect(roster.isModerator("player-2")).toBe(false);
  });

  it("creates a team and assigns a player to it", () => {
    const roster = new LobbyRoster();
    roster.addPlayer("player-1", "Kuba", "player");

    const team = roster.createTeam("Owls");
    roster.assignPlayerTeam("player-1", team.teamId);

    expect(roster.teamIdForPlayer("player-1")).toBe(team.teamId);
    expect(roster.memberIdsOfTeam(team.teamId)).toEqual(["player-1"]);
  });

  it("moves a player back to no team when assigned null", () => {
    const roster = new LobbyRoster();
    roster.addPlayer("player-1", "Kuba", "player");
    const team = roster.createTeam("Owls");
    roster.assignPlayerTeam("player-1", team.teamId);

    roster.assignPlayerTeam("player-1", null);

    expect(roster.teamIdForPlayer("player-1")).toBeNull();
  });

  it("throws assigning a team to an unknown player", () => {
    const roster = new LobbyRoster();
    const team = roster.createTeam("Owls");

    expect(() => roster.assignPlayerTeam("ghost", team.teamId)).toThrow(UnknownPlayerError);
  });

  it("throws assigning an unknown team to a real player", () => {
    const roster = new LobbyRoster();
    roster.addPlayer("player-1", "Kuba", "player");

    expect(() => roster.assignPlayerTeam("player-1", "no-such-team")).toThrow(UnknownTeamError);
  });

  it("marks a player disconnected without removing them", () => {
    const roster = new LobbyRoster();
    roster.addPlayer("player-1", "Kuba", "player");

    roster.setPlayerConnectionState("player-1", "disconnected");

    expect(roster.hasPlayer("player-1")).toBe(true);
    expect(roster.toLobbyState("R78Z").players[0]?.connectionState).toBe("disconnected");
  });

  it("transitions to active once startGame is called", () => {
    const roster = new LobbyRoster();

    roster.startGame();

    expect(roster.status).toBe("active");
  });

  it("lists every created team in toLobbyState even with no members", () => {
    const roster = new LobbyRoster();
    roster.createTeam("Owls");
    roster.createTeam("Foxes");

    const state = roster.toLobbyState("R78Z");

    expect(state.teams.map((team) => team.teamName).sort()).toEqual(["Foxes", "Owls"]);
  });
});
