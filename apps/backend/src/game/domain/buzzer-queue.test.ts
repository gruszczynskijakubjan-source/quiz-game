import { describe, expect, it } from "vitest";
import { BuzzerQueue } from "./buzzer-queue.js";

describe("BuzzerQueue", () => {
  it("accepts the first registration for a player and ranks it #1", () => {
    const queue = new BuzzerQueue();

    const result = queue.register("player-1", "Marta", 100);

    expect(result).toEqual({ outcome: "accepted", arrivalRank: 1 });
  });

  it("ranks subsequent distinct players in arrival order", () => {
    const queue = new BuzzerQueue();

    queue.register("player-1", "Marta", 100);
    const second = queue.register("player-2", "Kuba", 150);
    const third = queue.register("player-3", "Ola", 200);

    expect(second).toEqual({ outcome: "accepted", arrivalRank: 2 });
    expect(third).toEqual({ outcome: "accepted", arrivalRank: 3 });
  });

  it("rejects a second registration from the same player", () => {
    const queue = new BuzzerQueue();
    queue.register("player-1", "Marta", 100);

    const result = queue.register("player-1", "Marta", 200);

    expect(result).toEqual({ outcome: "alreadyRegistered" });
  });

  it("does not create a duplicate entry when a player is rejected", () => {
    const queue = new BuzzerQueue();
    queue.register("player-1", "Marta", 100);
    queue.register("player-1", "Marta", 200);

    expect(queue.toSnapshot()).toHaveLength(1);
  });

  it("exposes the first arrival via firstToArrive", () => {
    const queue = new BuzzerQueue();
    queue.register("player-1", "Marta", 100);
    queue.register("player-2", "Kuba", 150);

    expect(queue.firstToArrive?.playerId).toBe("player-1");
  });

  it("firstToArrive is undefined when nobody has buzzed", () => {
    const queue = new BuzzerQueue();

    expect(queue.firstToArrive).toBeUndefined();
  });

  it("toSnapshot preserves arrival order", () => {
    const queue = new BuzzerQueue();
    queue.register("player-2", "Kuba", 150);
    queue.register("player-1", "Marta", 100);

    const snapshot = queue.toSnapshot();

    expect(snapshot.map((entry) => entry.playerId)).toEqual(["player-2", "player-1"]);
  });
});
