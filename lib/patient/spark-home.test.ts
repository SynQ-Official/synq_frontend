import { describe, expect, it } from "vitest";
import { firstStepIndex, lowEnergyHints, sparkCardState, sparkPanels } from "@/lib/patient/spark-home";

describe("sparkCardState (home card)", () => {
  it("shows the error before the skeleton when there is no view yet", () => {
    expect(sparkCardState({ hasView: false, error: true, degraded: false, todayCount: 0 })).toBe("unavailable");
    expect(sparkCardState({ hasView: false, error: false, degraded: false, todayCount: 0 })).toBe("loading");
  });

  it("CALM shows the calm card, even with an error or a degraded engine", () => {
    expect(sparkCardState({ hasView: true, error: true, mode: "CALM", degraded: true, todayCount: 0 })).toBe("calm");
  });

  it("a failed action or a degraded plan with nothing to do is unavailable", () => {
    expect(sparkCardState({ hasView: true, error: true, mode: "NORMAL", degraded: false, todayCount: 2 })).toBe("unavailable");
    expect(sparkCardState({ hasView: true, error: false, mode: "NORMAL", degraded: true, todayCount: 0 })).toBe("unavailable");
  });

  it("empty and list", () => {
    expect(sparkCardState({ hasView: true, error: false, mode: "LOW_ENERGY", degraded: false, todayCount: 0 })).toBe("empty");
    expect(sparkCardState({ hasView: true, error: false, mode: "LOW_ENERGY", degraded: false, todayCount: 1 })).toBe("list");
  });
});

describe("sparkPanels (timer, how, undo, degraded notice)", () => {
  it("hides the timer and the how card when there is no view yet", () => {
    expect(sparkPanels({ hasView: false })).toMatchObject({ timer: false, how: false });
  });

  it("CALM hides the timer, the how card, undo and any engine notice", () => {
    expect(sparkPanels({ hasView: true, mode: "CALM" })).toEqual({ timer: false, how: false, undo: false, notice: false });
  });

  it("a flagged text never shows the engine notice", () => {
    expect(sparkPanels({ hasView: true, mode: "NORMAL", flagged: true })).toMatchObject({ timer: true, notice: false });
  });

  it("NORMAL and LOW_ENERGY show everything", () => {
    expect(sparkPanels({ hasView: true, mode: "LOW_ENERGY" })).toEqual({ timer: true, how: true, undo: true, notice: true });
  });
});

describe("firstStepIndex (LOW_ENERGY shows one step)", () => {
  const step = (done: boolean) => ({ text: "x", done });

  it("is the first step not done", () => {
    expect(firstStepIndex([step(true), step(false), step(false)])).toBe(1);
  });

  it("with every step done it stays on the last one, so it can be unticked", () => {
    expect(firstStepIndex([step(true), step(true)])).toBe(1);
  });

  it("is -1 without steps", () => {
    expect(firstStepIndex([])).toBe(-1);
  });
});

describe("lowEnergyHints (home card suggestions)", () => {
  it("LOW_ENERGY suggestions show with the task list, not only in the empty state", () => {
    expect(lowEnergyHints("LOW_ENERGY", ["DRINK_WATER", "TAKE_MEDICATION"])).toEqual(["DRINK_WATER", "TAKE_MEDICATION"]);
  });

  it("nothing extra is shown outside LOW_ENERGY", () => {
    expect(lowEnergyHints("NORMAL", ["DRINK_WATER"])).toEqual([]);
    expect(lowEnergyHints(undefined, ["DRINK_WATER"])).toEqual([]);
  });
});
