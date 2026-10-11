export type PlayerId = string;

export interface PlayerScore {
  readonly playerId: PlayerId;
  readonly systemPoints: number;
  readonly manualPoints: number;
}

interface MutablePlayerScore {
  systemPoints: number;
  manualPoints: number;
}

/**
 * The Team Score Aggregator's per-player backing store, from
 * docs/c4/03-components-game-engine.md — keeps the "system" (automatic,
 * from buzzer/ABCD resolution) and "manual" (moderator override) point
 * pools separate per docs/00-assumptions.md §3.3, and rolls up to a team
 * total on demand rather than maintaining a separate mutable team counter,
 * so the two can never drift apart.
 */
export class ScoreBoard {
  private readonly scoresByPlayerId = new Map<PlayerId, MutablePlayerScore>();

  public addSystemPoints(playerId: PlayerId, points: number): PlayerScore {
    const score = this.scoreFor(playerId);
    score.systemPoints += points;
    return this.toPlayerScore(playerId, score);
  }

  public addManualPoints(playerId: PlayerId, points: number): PlayerScore {
    const score = this.scoreFor(playerId);
    score.manualPoints += points;
    return this.toPlayerScore(playerId, score);
  }

  public scoreForPlayer(playerId: PlayerId): PlayerScore {
    return this.toPlayerScore(playerId, this.scoreFor(playerId));
  }

  public teamTotal(playerIds: ReadonlyArray<PlayerId>): PlayerScore {
    let systemPoints = 0;
    let manualPoints = 0;

    for (const playerId of playerIds) {
      const score = this.scoresByPlayerId.get(playerId);
      systemPoints += score?.systemPoints ?? 0;
      manualPoints += score?.manualPoints ?? 0;
    }

    return { playerId: "team", systemPoints, manualPoints };
  }

  public snapshot(): ReadonlyArray<PlayerScore> {
    return Array.from(this.scoresByPlayerId.entries()).map(([playerId, score]) =>
      this.toPlayerScore(playerId, score),
    );
  }

  public static fromSnapshot(scores: ReadonlyArray<PlayerScore>): ScoreBoard {
    const board = new ScoreBoard();
    for (const score of scores) {
      board.scoresByPlayerId.set(score.playerId, {
        systemPoints: score.systemPoints,
        manualPoints: score.manualPoints,
      });
    }
    return board;
  }

  private scoreFor(playerId: PlayerId): MutablePlayerScore {
    const existing = this.scoresByPlayerId.get(playerId);

    if (existing !== undefined) {
      return existing;
    }

    const created: MutablePlayerScore = { systemPoints: 0, manualPoints: 0 };
    this.scoresByPlayerId.set(playerId, created);
    return created;
  }

  private toPlayerScore(playerId: PlayerId, score: MutablePlayerScore): PlayerScore {
    return { playerId, systemPoints: score.systemPoints, manualPoints: score.manualPoints };
  }
}
