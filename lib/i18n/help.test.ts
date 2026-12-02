import { describe, expect, it } from "vitest";
import { fillHelpAnswer } from "@/lib/i18n/help";

describe("fillHelpAnswer", () => {
  it("isolates each Arabic number so its digit groups keep their order in right-to-left text", () => {
    expect(fillHelpAnswer("{numbers}", "ar")).toContain("⁦800 725462⁩");
  });

  it("leaves English numbers without bidi marks", () => {
    const text = fillHelpAnswer("{numbers}", "en");
    expect(text).toContain("800 725462");
    expect(text).not.toContain("⁦");
    expect(text).not.toContain("⁩");
  });
});
