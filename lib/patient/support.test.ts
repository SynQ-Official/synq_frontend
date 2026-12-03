import { describe, expect, it } from "vitest";
import { crisisSupport } from "./support";

describe("crisisSupport", () => {
  it("returns the support for a CRISIS answer, with its resources", () => {
    const support = { level: "CRISIS", emergencyResources: ["Samaritans 116 123"] };
    expect(crisisSupport({ support })).toEqual(support);
  });

  it("returns null for ELEVATED: that stays inline, not full screen", () => {
    expect(crisisSupport({ support: { level: "ELEVATED", emergencyResources: ["Samaritans 116 123"] } })).toBeNull();
  });

  it("returns null when the answer carries no support", () => {
    expect(crisisSupport({})).toBeNull();
    expect(crisisSupport({ support: null })).toBeNull();
  });

  it("returns the family's URGENT answer too", () => {
    expect(crisisSupport({ support: { level: "URGENT", emergencyResources: [] } })).toEqual({ level: "URGENT", emergencyResources: [] });
  });
});
