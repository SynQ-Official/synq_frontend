import { describe, expect, it } from "vitest";
import { opensCrisis } from "./mira-safety";

describe("opensCrisis", () => {
  it("opens when a successful turn moves the conversation into urgent safety", () => {
    expect(opensCrisis("routine", { level: "urgent", flags: ["self-harm"] })).toBe(true);
    expect(opensCrisis("needs_clarification", { level: "urgent", flags: [] })).toBe(true);
  });

  it("does not reopen while the engine keeps the urgent mode (sticky)", () => {
    expect(opensCrisis("urgent", { level: "urgent", flags: [] })).toBe(false);
  });

  it("does not open for routine or needs_clarification answers", () => {
    expect(opensCrisis("routine", { level: "routine", flags: [] })).toBe(false);
    expect(opensCrisis("routine", { level: "needs_clarification", flags: [] })).toBe(false);
  });

  it("does not open without a safety answer", () => {
    expect(opensCrisis("routine", undefined)).toBe(false);
    expect(opensCrisis(undefined, null)).toBe(false);
  });
});
