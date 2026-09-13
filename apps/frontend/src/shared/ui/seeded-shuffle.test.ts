import { describe, expect, it } from "vitest";
import { seededShuffle } from "./seeded-shuffle.js";

describe("seededShuffle", () => {
  it("produces the same order for the same seed every time", () => {
    const first = seededShuffle("question-42", 70);
    const second = seededShuffle("question-42", 70);

    expect(second).toEqual(first);
  });

  it("produces a different order for a different seed", () => {
    const a = seededShuffle("question-a", 70);
    const b = seededShuffle("question-b", 70);

    expect(a).not.toEqual(b);
  });

  it("includes every index exactly once", () => {
    const order = seededShuffle("question-1", 20);

    expect([...order].sort((x, y) => x - y)).toEqual(Array.from({ length: 20 }, (_, i) => i));
  });
});
