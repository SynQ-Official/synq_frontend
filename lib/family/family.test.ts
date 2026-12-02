import { describe, expect, it } from "vitest";
import { ApiError } from "@/lib/api/errors";
import { bandLevel, breathPhase, cleanNote, dayLabel, emptyCheckinForm, errorKind, fromObservation, groupByProtocol, isEmptyCheckin, localDate, methodToday, NOTE_MAX, pickLocalized, protectionGestures, reportRange, sceneAppearance, strainKey, strainLevel, todayEntry, toCheckinInput, visibleTabs, weekMoods } from "./logic";
import type { Overview, Permissions, RoomSceneConfig, WellbeingDay } from "./api";
import { familyCopy } from "./copy";

const none: Permissions = { canCheckin: false, canJournal: false, canViewReports: false, canUseGuidance: false, canViewResources: false, canUseSafetyPlan: false, childSelfReport: false, viewChildSelfReport: false, showClinician: false };

describe("family portal logic", () => {
  it("shows only the tabs the clinician granted", () => {
    expect(visibleTabs(none)).toEqual(["today"]);
    expect(visibleTabs({ ...none, canCheckin: true, canUseSafetyPlan: true })).toEqual(["today", "crisis"]);
    expect(visibleTabs({ ...none, canViewResources: true, canViewReports: true })).toEqual(["today", "space", "progress"]);
  });

  it("sends unknown answers as null with no source, known answers with their source", () => {
    const form = emptyCheckinForm();
    form.mood = { value: 2, source: "REPORTED_BY_CHILD" };
    form.sleepHours = { value: 7.5, source: "OBSERVED" };
    form.difficulties = ["sleep"];
    const input = toCheckinInput(form);
    expect(input).toEqual(expect.objectContaining({ mood: 2, energy: null, focus: null, sleepHours: 7.5, difficulties: ["sleep"] }));
    expect(input.sources).toEqual({ mood: "REPORTED_BY_CHILD", sleepHours: "OBSERVED" });
  });

  it("an all-unknown form is empty, and a saved observation round-trips", () => {
    expect(isEmptyCheckin(emptyCheckinForm())).toBe(true);
    const back = fromObservation({ mood: 3, energy: null, sources: { mood: "REPORTED_BY_CHILD", energy: "UNKNOWN" }, behaviors: ["calm"] });
    expect(back.mood).toEqual({ value: 3, source: "REPORTED_BY_CHILD" });
    expect(back.energy.value).toBeNull();
    expect(toCheckinInput(back).sources).toEqual({ mood: "REPORTED_BY_CHILD" });
  });

  it("maps server refusals to what the parent needs to know", () => {
    expect(errorKind(new ApiError("x", 403, "FAMILY_ACCESS_NOT_ACTIVE"))).toBe("not-active");
    expect(errorKind(new ApiError("x", 403, "FAMILY_PERMISSION_DENIED"))).toBe("denied");
    expect(errorKind(new ApiError("x", 409, "FAMILY_LINK_STALE"))).toBe("stale");
    expect(errorKind(new ApiError("x", 404))).toBe("not-found");
    expect(errorKind(new ApiError("x", 0))).toBe("network");
    expect(errorKind(new ApiError("x", 403, "EMAIL_NOT_VERIFIED"))).toBe("unverified");
    expect(errorKind(new Error("x"))).toBe("other");
  });
});

describe("parent self and room suggestion helpers", () => {
  it("maps strain bands to neutral copy keys, unknown when absent", () => {
    expect(strainKey("OK")).toBe("steady");
    expect(strainKey("WATCH")).toBe("watch");
    expect(strainKey("FATIGUED")).toBe("heavy");
    expect(strainKey("EXHAUSTED")).toBe("veryHeavy");
    expect(strainKey("UNKNOWN")).toBe("unknown");
    expect(strainKey(null)).toBe("unknown");
  });

  it("trims notes and refuses empty or over-long text", () => {
    expect(cleanNote("  hello  ")).toBe("hello");
    expect(cleanNote("   ")).toBeNull();
    expect(cleanNote("a".repeat(NOTE_MAX))).toHaveLength(NOTE_MAX);
    expect(cleanNote("a".repeat(NOTE_MAX + 1))).toBeNull();
  });

  it("uses the local calendar day and finds today's check-in", () => {
    expect(localDate(new Date(2026, 10, 9, 23, 30))).toBe("2026-11-09");
    const day = (id: string, date: string): WellbeingDay => ({ id, date, fatigue: 1, stress: 1, load: 1, needsRest: false, difficulties: [] });
    const days = [day("a", "2026-11-08T00:00:00.000Z"), day("b", "2026-11-09T00:00:00.000Z")];
    expect(todayEntry(days, "2026-11-09")?.id).toBe("b");
    expect(todayEntry(days, "2026-11-10")).toBeNull();
  });

  it("reads today's method answer and picks the localized text", () => {
    const logs = [{ resourceId: "r1", date: "2026-11-09", applied: "PARTLY" as const }];
    expect(methodToday(logs, "r1", "2026-11-09")).toBe("PARTLY");
    expect(methodToday(logs, "r1", "2026-11-10")).toBeNull();
    expect(methodToday(logs, "r2", "2026-11-09")).toBeNull();
    expect(pickLocalized({ en: "Walk", ar: "مشي" }, "ar")).toBe("مشي");
    expect(pickLocalized({ en: "Walk", ar: "" }, "ar")).toBe("Walk");
  });

  it("picks the day or evening light for the suggested room", () => {
    const light = (color: string) => ({ intensity: 1, temperature: 3000, color });
    const scene = { environment: { wallColor: "#ffffff", floorColor: "#000000", lightingDay: light("#aaaaaa"), lightingNight: light("#bbbbbb") } } as unknown as RoomSceneConfig;
    expect(sceneAppearance(scene, true).light.color).toBe("#bbbbbb");
    expect(sceneAppearance(scene, false).light.color).toBe("#aaaaaa");
  });

  it("groups resources by protocol in a fixed order, general last, keeping item order and dropping empty groups", () => {
    const item = (id: string, condition: "ADHD" | "BIPOLAR" | "PSYCHOSIS" | null) => ({ id, condition });
    const groups = groupByProtocol([item("g1", null), item("p1", "PSYCHOSIS"), item("a1", "ADHD"), item("g2", null), item("a2", "ADHD")]);
    expect(groups.map((g) => g.protocol)).toEqual(["ADHD", "PSYCHOSIS", "GENERAL"]);
    expect(groups[0].items.map((i) => i.id)).toEqual(["a1", "a2"]);
    expect(groups[2].items.map((i) => i.id)).toEqual(["g1", "g2"]);
    expect(groupByProtocol([item("b1", "BIPOLAR")]).map((g) => g.protocol)).toEqual(["BIPOLAR"]);
    expect(groupByProtocol([])).toEqual([]);
  });
});

function leaves(node: unknown, path = "", out = new Map<string, unknown>()): Map<string, unknown> {
  if (node && typeof node === "object") for (const [k, v] of Object.entries(node)) leaves(v, path ? `${path}.${k}` : k, out);
  else out.set(path, typeof node === "function" ? "function" : node);
  return out;
}

describe("SOS breathing and clinical summary", () => {
  it("cycles inhale, hold, exhale in 4-second phases and counts down", () => {
    expect(breathPhase(0)).toEqual({ phase: "inhale", remaining: 4 });
    expect(breathPhase(3)).toEqual({ phase: "inhale", remaining: 1 });
    expect(breathPhase(4)).toEqual({ phase: "hold", remaining: 4 });
    expect(breathPhase(8)).toEqual({ phase: "exhale", remaining: 4 });
    expect(breathPhase(12)).toEqual({ phase: "inhale", remaining: 4 });
  });

  it("builds a report period that ends today and spans month boundaries", () => {
    expect(reportRange(14, "2026-12-03")).toEqual({ from: "2026-11-20", to: "2026-12-03" });
    expect(reportRange(30, "2026-11-30")).toEqual({ from: "2026-11-01", to: "2026-11-30" });
  });
});

describe("family copy", () => {
  it("has every English key in Arabic", () => {
    const en = leaves(familyCopy.en);
    const ar = leaves(familyCopy.ar);
    for (const path of en.keys()) expect(ar.has(path), path).toBe(true);
  });

  it("writes the new parent sections in real Arabic, not English", () => {
    const en = leaves(familyCopy.en);
    const ar = leaves(familyCopy.ar);
    for (const section of ["me", "method", "suggest", "sharing"]) {
      for (const [path, value] of ar) {
        if (!path.startsWith(`${section}.`) || typeof value !== "string" || value === "function") continue;
        expect(value, path).toMatch(/[؀-ۿ]/);
        expect(value, path).not.toBe(en.get(path));
      }
    }
  });
});

describe("face levels and day labels", () => {
  it("maps a parent's 0..10 strain to a 1..5 face (5 calmest), boundaries included", () => {
    const cases: [number | null, 1 | 2 | 3 | 4 | 5 | null][] = [[null, null], [-1, null], [11, null], [Number.NaN, null], [0, 5], [2, 5], [3, 4], [4, 4], [5, 3], [6, 3], [7, 2], [8, 2], [9, 1], [10, 1]];
    for (const [n, level] of cases) expect(strainLevel(n), String(n)).toBe(level);
  });

  it("maps the strain band to a face, with no face when unknown", () => {
    expect(bandLevel("OK")).toBe(5);
    expect(bandLevel("WATCH")).toBe(3);
    expect(bandLevel("FATIGUED")).toBe(2);
    expect(bandLevel("EXHAUSTED")).toBe(1);
    expect(bandLevel("UNKNOWN")).toBeNull();
    expect(bandLevel(null)).toBeNull();
    expect(bandLevel()).toBeNull();
  });

  it("builds the 7 days ending today, oldest first, across a month boundary", () => {
    const week = weekMoods([{ date: "2026-11-29T00:00:00.000Z", mood: 4 }, { date: "2026-12-02", mood: null }], "2026-12-03");
    expect(week.map((d) => d.date)).toEqual(["2026-11-27", "2026-11-28", "2026-11-29", "2026-11-30", "2026-12-01", "2026-12-02", "2026-12-03"]);
    expect(week[2]).toEqual({ date: "2026-11-29", mood: 4, recorded: true });
    expect(week[5]).toEqual({ date: "2026-12-02", mood: null, recorded: true });
    expect(week[6]).toEqual({ date: "2026-12-03", mood: null, recorded: false });
  });

  it("returns 7 unrecorded days for empty input", () => {
    const week = weekMoods([], "2026-11-09");
    expect(week).toHaveLength(7);
    expect(week.every((d) => d.mood === null && !d.recorded)).toBe(true);
    expect(week[6].date).toBe("2026-11-09");
  });

  it("labels a journal day as today, yesterday, or its date", () => {
    expect(dayLabel("2026-11-29T09:00:00", "en", "2026-11-29")).toBe("Today");
    expect(dayLabel("2026-11-28", "en", "2026-11-29")).toBe("Yesterday");
    expect(dayLabel("2026-11-20", "en", "2026-11-29")).toMatch(/2026/);
    expect(dayLabel("2026-11-29", "ar", "2026-11-29")).toBe("اليوم");
  });
});

describe("circle of protection", () => {
  const now = Date.parse("2026-11-30T12:00:00Z");
  const base = { access: { permissions: { ...none, canCheckin: true, canUseSafetyPlan: true, canJournal: true } }, todayRecorded: false, attention: [{ code: "SAFETY_PLAN_NO_EMERGENCY_NUMBER" }], recentNotes: [] } as unknown as Overview;

  it("lists only granted gestures and marks them from server state", () => {
    expect(protectionGestures({ ...base, access: { ...base.access, permissions: none } }, now)).toEqual([]);
    expect(protectionGestures(base, now).map((g) => [g.key, g.done])).toEqual([["observe", false], ["safety", false], ["note", false]]);
    const done = { ...base, todayRecorded: true, attention: [], recentNotes: [{ id: "n", title: null, createdAt: "2026-11-27T08:00:00Z", analysisStatus: "COMPLETED" }] };
    expect(protectionGestures(done, now).every((g) => g.done)).toBe(true);
  });

  it("does not count a note older than a week", () => {
    const old = { ...base, recentNotes: [{ id: "n", title: null, createdAt: "2026-11-20T08:00:00Z", analysisStatus: "COMPLETED" }] };
    expect(protectionGestures(old, now).find((g) => g.key === "note")?.done).toBe(false);
  });
});
