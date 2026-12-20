import { describe, expect, it } from "vitest";
import { GENERIC, validationMessage } from "./validation";

describe("validationMessage", () => {
  it.each(["en", "ar", "fr"] as const)("never answers in another language: %s", (lang) => {
    for (const code of ["isNotEmpty", "isPhone", "phoneCountryRequired", "phoneNotPossible", "phoneNotValid", "isDateString", "UNDER_18"]) {
      expect(validationMessage(code, lang)).not.toBe(GENERIC[lang]);
    }
    expect(validationMessage("phoneNotValid", "ar")).toMatch(/[\u0600-\u06FF]/);
  });

  it("answers a generic translated message for an unknown or missing code, never the code", () => {
    expect(validationMessage("brandNewCode", "fr")).toBe(GENERIC.fr);
    expect(validationMessage(undefined, "ar")).toBe(GENERIC.ar);
  });
});
