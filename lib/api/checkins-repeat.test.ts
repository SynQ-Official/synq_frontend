import { afterEach, describe, expect, it, vi } from "vitest";
import { apiUrl } from "./config";
import { checkinsApi } from "./patient";
import { getCrisis, resetCrisis } from "@/lib/patient/crisis-store";

const SAVED = {
  data: { id: "c1", date: "2026-12-03", mood: 4, energy: 3, focus: 4, sleepHours: 7, goals: [] },
};

afterEach(() => vi.unstubAllGlobals());

describe("checkinsApi.repeatYesterday", () => {
  it("posts the local day to the one-tap route and returns the saved check-in as sent", async () => {
    const fetchMock = vi.fn(async () => new Response(JSON.stringify(SAVED), { status: 200, headers: { "content-type": "application/json" } }));
    vi.stubGlobal("fetch", fetchMock);

    await expect(checkinsApi.repeatYesterday("2026-12-03")).resolves.toEqual(SAVED);

    // The client may refresh the session before a write: the API call is the one addressed to the route.
    const call = (fetchMock.mock.calls as unknown as Array<[string, RequestInit]>).find(([url]) => url === apiUrl("/me/checkins/same-as-yesterday"));
    expect(call?.[1].method).toBe("POST");
    expect(JSON.parse(String(call?.[1].body))).toEqual({ date: "2026-12-03" });
  });
});

describe("checkinsApi.repeatYesterday crisis path", () => {
  it("opens Crisis Mode through guardedPatient when the one-tap answers with crisis support", async () => {
    resetCrisis();
    const support = { level: "CRISIS", emergencyResources: ["Samaritans 116 123"] };
    const fetchMock = vi.fn(async () => new Response(JSON.stringify({ ...SAVED, support }), { status: 200, headers: { "content-type": "application/json" } }));
    vi.stubGlobal("fetch", fetchMock);

    await checkinsApi.repeatYesterday("2026-12-03");

    expect(getCrisis()).toEqual(expect.objectContaining({ surface: "patient", resources: support.emergencyResources }));
    resetCrisis();
  });
});

describe("checkinsApi.today", () => {
  it("returns canRepeatYesterday next to the check-in, as the server sends it", async () => {
    const fetchMock = vi.fn(async () => new Response(JSON.stringify({ data: null, canRepeatYesterday: true }), { status: 200, headers: { "content-type": "application/json" } }));
    vi.stubGlobal("fetch", fetchMock);

    await expect(checkinsApi.today("2026-12-03")).resolves.toEqual({ data: null, canRepeatYesterday: true });
  });
});
