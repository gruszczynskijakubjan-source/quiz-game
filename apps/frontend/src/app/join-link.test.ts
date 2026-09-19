import { describe, expect, it } from "vitest";
import { extractJoinCode } from "./join-link.js";

describe("extractJoinCode", () => {
  it("returns the code from a JoinQrCode-style query string", () => {
    expect(extractJoinCode("?join=AB12")).toBe("AB12");
  });

  it("returns null when there is no join param", () => {
    expect(extractJoinCode("")).toBeNull();
  });

  it("reads the join param alongside other query params", () => {
    expect(extractJoinCode("?foo=bar&join=AB12")).toBe("AB12");
  });
});
