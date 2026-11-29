import { describe, expect, it } from "vitest";
import { reasonLines } from "./reasons";

describe("reasonLines", () => {
  it("explains a counted difficulty in English, singular for one occurrence", () => {
    expect(reasonLines([{ code: "difficulty", tag: "sleep", count: 3 }], "en")).toEqual(["Suggested for: Sleep (noted 3 times)"]);
    expect(reasonLines([{ code: "difficulty", tag: "sleep", count: 2 }], "en")).toEqual(["Suggested for: Sleep (noted 2 times)"]);
    expect(reasonLines([{ code: "difficulty", tag: "sleep", count: 11 }], "en")).toEqual(["Suggested for: Sleep (noted 11 times)"]);
    expect(reasonLines([{ code: "difficulty", tag: "sleep", count: 1 }], "en")).toEqual(["Suggested for: Sleep (noted once)"]);
  });

  it("explains an uncounted difficulty without a count", () => {
    expect(reasonLines([{ code: "difficulty", tag: "focus", count: null }], "en")).toEqual(["Suggested for: Focus"]);
  });

  it("falls back to the raw tag when no label exists", () => {
    expect(reasonLines([{ code: "difficulty", tag: "screen-time", count: 2 }], "en")).toEqual(["Suggested for: screen-time (noted 2 times)"]);
    expect(reasonLines([{ code: "difficulty", tag: "screen-time", count: null }], "en")).toEqual(["Suggested for: screen-time"]);
  });

  it("maps the non-difficulty reasons to their lines", () => {
    expect(reasonLines([{ code: "parent_strain" }], "en")).toEqual(["Suggested because you have been very tired lately"]);
    expect(reasonLines([{ code: "low_effort" }], "en")).toEqual(["Quick to try"]);
    expect(reasonLines([{ code: "method_hard_to_apply" }], "en")).toEqual(["An alternative to a method that was hard to apply"]);
  });

  it("shows at most two lines, and none without reasons", () => {
    const three = [{ code: "low_effort" as const }, { code: "parent_strain" as const }, { code: "method_hard_to_apply" as const }];
    expect(reasonLines(three, "en")).toHaveLength(2);
    expect(reasonLines([], "en")).toEqual([]);
  });

  it("writes Arabic lines with the right count form for 1, 2, 3, 11 and no count", () => {
    expect(reasonLines([{ code: "difficulty", tag: "school", count: 1 }], "ar")).toEqual(["مقترح بسبب: المدرسة (لوحظت مرة واحدة)"]);
    expect(reasonLines([{ code: "difficulty", tag: "sleep", count: 2 }], "ar")).toEqual(["مقترح بسبب: النوم (لوحظت مرتين)"]);
    expect(reasonLines([{ code: "difficulty", tag: "sleep", count: 3 }], "ar")).toEqual(["مقترح بسبب: النوم (لوحظت 3 مرات)"]);
    expect(reasonLines([{ code: "difficulty", tag: "sleep", count: 11 }], "ar")).toEqual(["مقترح بسبب: النوم (لوحظت 11 مرة)"]);
    expect(reasonLines([{ code: "difficulty", tag: "worry", count: null }], "ar")).toEqual(["مقترح بسبب: القلق"]);
    expect(reasonLines([{ code: "low_effort" }], "ar")).toEqual(["سهل التجربة"]);
  });
});
