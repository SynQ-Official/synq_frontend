import { describe, expect, it } from "vitest";
import { orientationBlocksRoute } from "./orientation-gate";

describe("orientationBlocksRoute", () => {
  it("sends a verified patient with no orientation from the dashboard to /orientation", () => {
    expect(orientationBlocksRoute("/dashboard", true)).toBe(true);
    expect(orientationBlocksRoute("/dashboard/journal", undefined)).toBe(true);
  });

  it("never blocks an unverified patient (Mira would refuse the orientation)", () => {
    expect(orientationBlocksRoute("/dashboard", false)).toBe(false);
    expect(orientationBlocksRoute("/dashboard/journal", false)).toBe(false);
  });

  it("never blocks the check-in, the safety plan (settings) or help", () => {
    for (const path of ["/dashboard/check-in", "/dashboard/settings", "/dashboard/settings/access"]) {
      expect(orientationBlocksRoute(path, true), path).toBe(false);
    }
  });

  it("does not apply outside the dashboard", () => {
    expect(orientationBlocksRoute("/orientation", true)).toBe(false);
    expect(orientationBlocksRoute(null, true)).toBe(false);
  });
});
