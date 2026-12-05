import { afterEach, describe, expect, it, vi } from "vitest";
import { familyApi, type RoutineSlot, type RoutineStep } from "./api";
import { familyCopy } from "./copy";
import { canToggleRoutine, routineBySlot, showCalmCareLine } from "./routine";

// The step codes the backend routine builder emits (synq_backend src/modules/family/child-routine.util.ts).
const CODES = ["morning_start", "homework_short", "activity_change_reset", "bedtime_wind_down", "morning_minimum", "bedtime_early", "low_stimulation_start", "quiet_space", "calm_bedtime"];
const SLOTS: RoutineSlot[] = ["MORNING", "HOMEWORK", "TRANSITION", "BEDTIME"];

afterEach(() => vi.unstubAllGlobals());

describe("routine copy", () => {
  it("every step code and slot has a label in English and Arabic", () => {
    for (const lang of ["en", "ar"] as const) {
      const routine = familyCopy[lang].routine;
      for (const code of CODES) expect(routine.steps[code], `${lang}:${code}`).toEqual(expect.any(String));
      for (const slot of SLOTS) expect(routine.slots[slot], `${lang}:${slot}`).toEqual(expect.any(String));
    }
  });

  it("the Arabic labels are translated, not copied from English", () => {
    for (const code of CODES) expect(familyCopy.ar.routine.steps[code]).not.toBe(familyCopy.en.routine.steps[code]);
  });

  it("no label assumes a school day", () => {
    expect(familyCopy.en.routine.steps.activity_change_reset).not.toMatch(/school/i);
  });

  it("the CALM line is written in English and Arabic", () => {
    expect(familyCopy.en.routine.calmCare).toEqual(expect.any(String));
    expect(familyCopy.ar.routine.calmCare).toEqual(expect.any(String));
  });

  it("the Arabic empty state uses the right grammar", () => {
    expect(familyCopy.ar.routine.empty).not.toContain("لتظهر روتين");
  });
});

describe("routine decisions", () => {
  const step = (id: string, slot: RoutineSlot, doneAt: string | null = null): RoutineStep => ({ id, slot, code: id, doneAt });

  it("a toggle is allowed only when no other toggle is in flight", () => {
    expect(canToggleRoutine(null)).toBe(true);
    expect(canToggleRoutine("item-1")).toBe(false);
  });

  it("the CALM line shows only for a CALM day", () => {
    expect(showCalmCareLine("CALM")).toBe(true);
    expect(showCalmCareLine("NORMAL")).toBe(false);
    expect(showCalmCareLine("LOW_ENERGY")).toBe(false);
    expect(showCalmCareLine(null)).toBe(false);
  });

  it("groups the steps by slot in the day's order and drops empty slots", () => {
    const groups = routineBySlot([step("b", "BEDTIME"), step("m", "MORNING"), step("b2", "BEDTIME", "2026-12-03T10:00:00.000Z")]);
    expect(groups.map((group) => group.slot)).toEqual(["MORNING", "BEDTIME"]);
    expect(groups[1].steps.map((item) => item.id)).toEqual(["b", "b2"]);
  });
});

describe("routine API", () => {
  const gateway = () => {
    const fetchMock = vi.fn<(url: string, init?: RequestInit) => Promise<Response>>(async () => new Response(JSON.stringify({ data: [], meta: { day: "2026-12-03", mode: null } }), { status: 200, headers: { "Content-Type": "application/json" } }));
    vi.stubGlobal("fetch", fetchMock);
    return fetchMock;
  };

  it("reads the routine of one child for one day", async () => {
    const fetchMock = gateway();
    await familyApi.routine("c1", "2026-12-03");
    const urls = fetchMock.mock.calls.map((call) => String(call[0]));
    expect(urls.some((url) => url.includes("/parent/children/c1/routine?date=2026-12-03"))).toBe(true);
  });

  it("marks one step done with PATCH", async () => {
    const fetchMock = gateway();
    await familyApi.setRoutineStep("c1", "item-1", true);
    const patch = fetchMock.mock.calls.find((call) => String(call[0]).includes("/parent/children/c1/routine/item-1"));
    expect(patch?.[1]).toMatchObject({ method: "PATCH", body: JSON.stringify({ done: true }) });
  });
});
