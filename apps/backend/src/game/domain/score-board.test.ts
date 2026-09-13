import { describe, expect, it } from "vitest";
import { ScoreBoard } from "./score-board.js";

describe("ScoreBoard", () => {
  it("starts every player at zero", () => {
    const board = new ScoreBoard();

    expect(board.scoreForPlayer("player-1")).toEqual({
      playerId: "player-1",
      systemPoints: 0,
      manualPoints: 0,
    });
  });

  it("accumulates system points across multiple awards", () => {
    const board = new ScoreBoard();

    board.addSystemPoints("player-1", 2);
    const result = board.addSystemPoints("player-1", 1);

    expect(result.systemPoints).toBe(3);
  });

  it("keeps system and manual points in separate pools", () => {
    const board = new ScoreBoard();

    board.addSystemPoints("player-1", 2);
    const result = board.addManualPoints("player-1", 5);

    expect(result).toEqual({ playerId: "player-1", systemPoints: 2, manualPoints: 5 });
  });

  it("does not let one player's points leak into another's", () => {
    const board = new ScoreBoard();

    board.addSystemPoints("player-1", 10);

    expect(board.scoreForPlayer("player-2").systemPoints).toBe(0);
  });

  it("sums a team's total across its members, split by pool", () => {
    const board = new ScoreBoard();
    board.addSystemPoints("player-1", 2);
    board.addManualPoints("player-1", 1);
    board.addSystemPoints("player-2", 3);

    const total = board.teamTotal(["player-1", "player-2"]);

    expect(total.systemPoints).toBe(5);
    expect(total.manualPoints).toBe(1);
  });

  it("treats a team member with no recorded score as zero, not an error", () => {
    const board = new ScoreBoard();
    board.addSystemPoints("player-1", 4);

    const total = board.teamTotal(["player-1", "player-never-scored"]);

    expect(total.systemPoints).toBe(4);
  });

  it("snapshot lists every player who has ever scored", () => {
    const board = new ScoreBoard();
    board.addSystemPoints("player-1", 1);
    board.addManualPoints("player-2", 1);

    const snapshot = board.snapshot();

    expect(snapshot.map((score) => score.playerId).sort()).toEqual(["player-1", "player-2"]);
  });
});
