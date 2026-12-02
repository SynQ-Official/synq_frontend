import { describe, expect, it } from "vitest";
import { homeHowCopy } from "@/lib/i18n/homeHow";

describe("home steps", () => {
  it("has the same number of steps in English and Arabic", () => {
    expect(homeHowCopy.en.how.steps).toHaveLength(homeHowCopy.ar.how.steps.length);
  });
});
