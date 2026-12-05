import { describe, expect, it, vi } from "vitest";
import { saveCheckinThenSpark, sparkAfterCheckin } from "@/lib/patient/checkin-spark";

const checkin = { id: "c1" } as never;
const crisis = { level: "CRISIS", emergencyResources: ["999"] };

describe("sparkAfterCheckin", () => {
  it("plans for ADHD without a crisis, never for bipolar or schizophrenia (no Spark there)", () => {
    expect(sparkAfterCheckin("ADHD", null)).toBe(true);
    for (const track of ["BIPOLAR", "SCHIZOPHRENIA"] as const) expect(sparkAfterCheckin(track, null)).toBe(false);
    expect(sparkAfterCheckin("ADHD", { level: "ELEVATED" })).toBe(true);
  });

  it("never plans on a crisis, nor for an unspecified track", () => {
    expect(sparkAfterCheckin("ADHD", crisis)).toBe(false);
    expect(sparkAfterCheckin("UNSPECIFIED", null)).toBe(false);
    expect(sparkAfterCheckin(undefined, null)).toBe(false);
  });
});

describe("saveCheckinThenSpark", () => {
  it("drops the cached plan right after the save, before any replan", async () => {
    const order: string[] = [];
    const invalidate = vi.fn((prefix: string) => order.push(`invalidate:${prefix}`));
    const replan = vi.fn(async () => { order.push("replan"); });
    await saveCheckinThenSpark({} as never, "ADHD", { create: async () => ({ data: checkin }), invalidate, replan }).then((r) => r.planning);
    expect(order[0]).toBe("invalidate:checkins");
    expect(order.indexOf("invalidate:spark:")).toBeGreaterThan(-1);
    expect(order.indexOf("invalidate:spark:")).toBeLessThan(order.indexOf("replan"));
  });

  it("refreshes the plan again after the replan, so the card never shows the pre-check-in order", async () => {
    const order: string[] = [];
    const replan = vi.fn(async () => { order.push("replan"); });
    const invalidate = vi.fn((prefix: string) => order.push(prefix));
    const { planning } = await saveCheckinThenSpark({} as never, "ADHD", { create: async () => ({ data: checkin }), invalidate, replan });
    await planning;
    expect(order.slice(-2)).toEqual(["replan", "spark:"]);
  });

  it("a crisis answer skips the replan and still refreshes nothing stale", async () => {
    const replan = vi.fn(async () => undefined);
    const invalidate = vi.fn();
    const result = await saveCheckinThenSpark({} as never, "ADHD", { create: async () => ({ data: checkin, support: crisis }), invalidate, replan });
    expect(replan).not.toHaveBeenCalled();
    expect(result.planning).toBeNull();
    expect(result.support).toEqual(crisis);
  });

  it("a failed replan changes nothing for the saved check-in", async () => {
    const replan = vi.fn(async () => { throw new Error("down"); });
    const invalidate = vi.fn();
    const result = await saveCheckinThenSpark({} as never, "ADHD", { create: async () => ({ data: checkin }), invalidate, replan });
    await expect(result.planning).resolves.toBeUndefined();
    expect(result.checkin).toBe(checkin);
  });
});
