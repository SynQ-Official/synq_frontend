import { describe, expect, it } from "vitest";
import { patientCopy } from "./patient";
import { copy } from "./config";

/** Every key and text value in a copy tree, depth first. */
function entries(node: unknown, path: string[] = []): { path: string; value: unknown }[] {
  if (node === null || typeof node !== "object") return [{ path: path.join("."), value: node }];
  return Object.entries(node).flatMap(([key, child]) => [{ path: [...path, key].join("."), value: child }, ...entries(child, [...path, key])]);
}

describe("streak copy is gone", () => {
  for (const lang of ["en", "ar"] as const) {
    it(`patient copy (${lang}) has no streak key`, () => {
      const keys = entries(patientCopy[lang]).filter(({ path }) => /streak|longest/i.test(path.split(".").pop() ?? ""));
      expect(keys.map(({ path }) => path)).toEqual([]);
    });

    it(`landing copy (${lang}) has no streak stat`, () => {
      const landing = copy[lang].homeLanding.hero;
      expect(landing.stats.join(" ").toLowerCase()).not.toMatch(/streak/);
      expect(landing.stats.join(" ")).not.toContain("التتابع");
    });
  }

  // English only: the streak wording is matched in English text; the Arabic copy is covered by the key check above.
  it("patient copy (en) has no streak wording in its text", () => {
    const texts = entries(patientCopy.en).filter(({ value }) => typeof value === "string");
    expect(texts.filter(({ value }) => /streak|keep it going|keep the rhythm/i.test(value as string)).map(({ path }) => path)).toEqual([]);
  });
});
