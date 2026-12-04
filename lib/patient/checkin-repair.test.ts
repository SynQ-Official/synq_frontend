import { describe, expect, it } from "vitest";
import { checkinPayload, isRepairMode } from "./checkin-repair";
import { localDay } from "./format";

// Friday 4 December 2026, local time (the patient's day, whatever the zone).
const NOW = new Date(2026, 11, 4, 9, 30);
const day = (offset: number) => localDay(new Date(2026, 11, 4 + offset, 12));

describe("isRepairMode", () => {
  it("is off for a first-ever check-in (the API reports no earlier check-in: null)", () => {
    expect(isRepairMode(null, NOW)).toBe(false);
  });

  it("is off when the last check-in could not be looked up (undefined), so the normal flow is used", () => {
    expect(isRepairMode(undefined, NOW)).toBe(false);
  });

  it("is on after 31 days without a check-in", () => {
    expect(isRepairMode(day(-31), NOW)).toBe(true);
  });

  it("is on after 200 days without a check-in", () => {
    expect(isRepairMode(day(-200), NOW)).toBe(true);
  });

  it("is on after three days without a check-in", () => {
    expect(isRepairMode(day(-3), NOW)).toBe(true);
  });

  it("is off when the last check-in was yesterday", () => {
    expect(isRepairMode(day(-1), NOW)).toBe(false);
  });

  it("is off when the last check-in was the day before yesterday", () => {
    expect(isRepairMode(day(-2), NOW)).toBe(false);
  });

  it("accepts timestamps as well as YYYY-MM-DD days", () => {
    expect(isRepairMode(`${day(-4)}T00:00:00.000Z`, NOW)).toBe(true);
    expect(isRepairMode(`${day(-1)}T23:00:00.000Z`, NOW)).toBe(false);
  });

  it("counts days on the local calendar shortly after midnight", () => {
    // Shortly after local midnight: yesterday is the 3rd and the day before is the 2nd, both on the local calendar.
    const justAfterMidnight = new Date(2026, 11, 4, 0, 30);
    expect(isRepairMode(day(-2), justAfterMidnight)).toBe(false);
    expect(isRepairMode(day(-3), justAfterMidnight)).toBe(true);
  });
});

describe("checkinPayload", () => {
  it("omits the focus key entirely when focus is not answered (the API refuses an explicit null)", () => {
    const payload = checkinPayload({ mood: 3, energy: 2, sleepHours: 7 }, null);
    expect(payload).toEqual({ mood: 3, energy: 2, sleepHours: 7 });
    expect(payload).not.toHaveProperty("focus");
    expect(payload).not.toHaveProperty("goals");
  });

  it("includes focus when it was answered", () => {
    expect(checkinPayload({ mood: 3, energy: 2, focus: 4, sleepHours: 7 }, null)).toEqual({ mood: 3, energy: 2, focus: 4, sleepHours: 7 });
  });

  it("sends goals only when they are given", () => {
    expect(checkinPayload({ mood: 3, energy: 2, sleepHours: 7 }, [{ title: "Walk" }])).toMatchObject({ goals: [{ title: "Walk" }] });
  });
});
