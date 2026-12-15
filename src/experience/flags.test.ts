import { beforeEach, describe, expect, it } from "vitest";
import { experienceEnabled } from "./flags";

describe("experienceEnabled", () => {
  beforeEach(() => {
    window.sessionStorage.clear();
  });

  it("defaults to false when no flag is set", () => {
    expect(experienceEnabled("")).toBe(false);
  });

  it("enables when ?experience=1 is passed and persists in sessionStorage", () => {
    expect(experienceEnabled("?experience=1")).toBe(true);
    expect(window.sessionStorage.getItem("xp:flag")).toBe("1");
    expect(experienceEnabled("")).toBe(true);
  });

  it("disables when ?experience=0 overrides a stored 1", () => {
    experienceEnabled("?experience=1");
    expect(experienceEnabled("?experience=0")).toBe(false);
    expect(window.sessionStorage.getItem("xp:flag")).toBe("0");
    expect(experienceEnabled("")).toBe(false);
  });
});
