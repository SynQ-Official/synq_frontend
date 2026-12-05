import { describe, expect, it } from "vitest";
import { dictationCopy } from "./dictation";

describe("dictation copy", () => {
  it("has the same keys in English and Arabic", () => {
    expect(Object.keys(dictationCopy("ar")).sort()).toEqual(Object.keys(dictationCopy("en")).sort());
  });

  it("uses the agreed Arabic wording to withdraw consent", () => {
    expect(dictationCopy("ar").withdraw).toBe("ألغِ الموافقة على الإملاء الصوتي");
  });
});
