import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { safetyPlanApi } from "@/lib/api/patient";
import type { SafetyPlan } from "@/lib/api/patient-types";
import { clearTokens, markSignedOut, purgePatientData, saveTokens } from "@/lib/api/tokens";
import { isDialable, readCachedSafetyPlan, refreshSafetyPlan, saveTrustedContact } from "./safety-plan";

vi.mock("@/lib/api/patient", () => ({ safetyPlanApi: { get: vi.fn(), update: vi.fn() } }));

const get = vi.mocked(safetyPlanApi.get);
const update = vi.mocked(safetyPlanApi.update);

const PLAN: SafetyPlan = {
  trustedContact: { name: "Sara", phone: "+216 22 000 111", relation: "sister" },
  instructions: "Call the clinic first.",
  instructionsUpdatedAt: null,
  audio: null,
};
const NEXT_PLAN: SafetyPlan = { ...PLAN, trustedContact: { name: "Yassine", phone: "+216 98 765 432", relation: null } };

/** Minimal Web Storage, enough for the token and cache helpers. */
function memoryStorage() {
  const data = new Map<string, string>();
  return {
    get length() { return data.size; },
    key: (index: number) => [...data.keys()][index] ?? null,
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => { data.set(key, value); },
    removeItem: (key: string) => { data.delete(key); },
    keys: () => [...data.keys()],
  };
}

const token = (user: string) => ({ access_token: `token-${user}`, user: { id: user, nickname: "n" } });

/** A request the test resolves by hand, so the sign-out or account change can happen while it is in flight. */
function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((done) => { resolve = done; });
  return { promise, resolve };
}

let storage: ReturnType<typeof memoryStorage>;

beforeEach(() => {
  storage = memoryStorage();
  vi.stubGlobal("window", { localStorage: storage, sessionStorage: memoryStorage() });
  get.mockReset();
  update.mockReset();
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("the safety plan cache is per patient", () => {
  it("reads back what the refresh stored for the signed-in patient", async () => {
    saveTokens(token("A"));
    get.mockResolvedValue(PLAN);
    await refreshSafetyPlan();
    expect(readCachedSafetyPlan()).toEqual(PLAN);
    expect(storage.keys()).toContain("synq_safety_plan:A");
  });

  it("does not read a plan stored under another patient's id", () => {
    saveTokens(token("A"));
    storage.setItem("synq_safety_plan:B", JSON.stringify(PLAN));
    expect(readCachedSafetyPlan()).toBeNull();
  });

  it("another tab signing in as B does not move this tab's plan (A)", async () => {
    saveTokens(token("A"));
    get.mockResolvedValue(PLAN);
    storage.setItem("synq_user", JSON.stringify({ id: "B", nickname: "n" })); // tab 2 signed B in
    await refreshSafetyPlan();
    expect(storage.keys()).toContain("synq_safety_plan:A");
    expect(storage.keys()).not.toContain("synq_safety_plan:B");
    expect(readCachedSafetyPlan()).toEqual(PLAN);
  });

  it("signing out in this tab removes only this tab's plan", async () => {
    saveTokens(token("A"));
    get.mockResolvedValue(PLAN);
    await refreshSafetyPlan();
    storage.setItem("synq_safety_plan:B", JSON.stringify(NEXT_PLAN));
    clearTokens();
    expect(storage.keys()).not.toContain("synq_safety_plan:A");
    expect(storage.keys()).toContain("synq_safety_plan:B");
  });

  it("an answer without trustedContact is not cached", async () => {
    saveTokens(token("A"));
    get.mockResolvedValue({} as SafetyPlan);
    await expect(refreshSafetyPlan()).resolves.toBeNull();
    update.mockResolvedValue("oops" as unknown as SafetyPlan);
    await expect(saveTrustedContact(null)).rejects.toThrow();
    expect(storage.keys().some((key) => key.startsWith("synq_safety_plan"))).toBe(false);
  });

  it("a fetch that started before a save does not replace the saved plan", async () => {
    saveTokens(token("A"));
    const answer = deferred<SafetyPlan>();
    get.mockReturnValue(answer.promise);
    const pending = refreshSafetyPlan();
    update.mockResolvedValue(NEXT_PLAN);
    await saveTrustedContact({ name: "Yassine", phone: "+216 98 765 432" });
    answer.resolve(PLAN); // the older state arrives last
    await expect(pending).resolves.toBeNull();
    expect(readCachedSafetyPlan()).toEqual(NEXT_PLAN);
  });

  it("is removed on sign-out", async () => {
    saveTokens(token("A"));
    get.mockResolvedValue(PLAN);
    await refreshSafetyPlan();
    clearTokens();
    expect(storage.keys().some((key) => key.startsWith("synq_safety_plan"))).toBe(false);
    expect(readCachedSafetyPlan()).toBeNull();
  });

  it("is removed by purgePatientData", async () => {
    saveTokens(token("A"));
    get.mockResolvedValue(PLAN);
    await refreshSafetyPlan();
    purgePatientData();
    expect(storage.keys().some((key) => key.startsWith("synq_safety_plan"))).toBe(false);
  });

  it("is removed when another account signs in on the device", async () => {
    saveTokens(token("A"));
    get.mockResolvedValue(PLAN);
    await refreshSafetyPlan();
    saveTokens(token("B"));
    expect(storage.keys()).not.toContain("synq_safety_plan:A");
    expect(readCachedSafetyPlan()).toBeNull();
  });

  it("keeps the last cached plan when a refresh fails", async () => {
    saveTokens(token("A"));
    get.mockResolvedValueOnce(PLAN);
    await refreshSafetyPlan();
    get.mockRejectedValueOnce(new Error("offline"));
    await expect(refreshSafetyPlan()).resolves.toBeNull();
    expect(readCachedSafetyPlan()).toEqual(PLAN);
  });

  it("ignores a response that arrives after sign-out", async () => {
    saveTokens(token("A"));
    const answer = deferred<SafetyPlan>();
    get.mockReturnValue(answer.promise);
    const pending = refreshSafetyPlan();
    clearTokens();
    answer.resolve(PLAN);
    await pending;
    expect(storage.keys().some((key) => key.startsWith("synq_safety_plan"))).toBe(false);
  });

  it("ignores a response that arrives after an account change", async () => {
    saveTokens(token("A"));
    const answer = deferred<SafetyPlan>();
    get.mockReturnValue(answer.promise);
    const pending = refreshSafetyPlan();
    saveTokens(token("B"));
    answer.resolve(PLAN);
    await pending;
    expect(storage.keys()).not.toContain("synq_safety_plan:A");
    expect(storage.keys()).not.toContain("synq_safety_plan:B");
    expect(readCachedSafetyPlan()).toBeNull();
  });

  it("saving the trusted contact updates the cache", async () => {
    saveTokens(token("A"));
    update.mockResolvedValue(NEXT_PLAN);
    const saved = await saveTrustedContact({ name: "Yassine", phone: "+216 98 765 432" });
    expect(update).toHaveBeenCalledWith({ name: "Yassine", phone: "+216 98 765 432" });
    expect(saved).toEqual(NEXT_PLAN);
    expect(readCachedSafetyPlan()).toEqual(NEXT_PLAN);
  });

  it("removing the trusted contact sends null and caches the answer", async () => {
    saveTokens(token("A"));
    update.mockResolvedValue({ ...PLAN, trustedContact: null });
    await saveTrustedContact(null);
    expect(update).toHaveBeenCalledWith(null);
    expect(readCachedSafetyPlan()?.trustedContact).toBeNull();
  });
});

describe("clearTokens removes the plan even when this tab's session is not in memory", () => {
  it("a reload with an expired cookie: only synq_user and the plan are in storage", () => {
    clearTokens(); // this tab holds no session
    storage.setItem("synq_user", JSON.stringify({ id: "A", nickname: "n" }));
    storage.setItem("synq_safety_plan:A", JSON.stringify(PLAN));
    clearTokens();
    expect(storage.keys()).not.toContain("synq_safety_plan:A");
    expect(storage.getItem("synq_user")).toBeNull();
  });

  it("markSignedOut() then clearTokens() removes the plan", async () => {
    saveTokens(token("A"));
    get.mockResolvedValue(PLAN);
    await refreshSafetyPlan();
    markSignedOut();
    clearTokens();
    expect(storage.keys().some((key) => key.startsWith("synq_safety_plan"))).toBe(false);
  });
});

describe("isDialable", () => {
  it("accepts a number with at least three digits, as the API does", () => {
    expect(isDialable("+216 22 000 111")).toBe(true);
    expect(isDialable("112")).toBe(true);
    expect(isDialable("(01) 23-45")).toBe(true);
  });

  it("refuses what cannot be dialled", () => {
    expect(isDialable("")).toBe(false);
    expect(isDialable("+")).toBe(false);
    expect(isDialable("12")).toBe(false);
    expect(isDialable("(--)")).toBe(false);
    expect(isDialable("call me")).toBe(false);
    expect(isDialable("1".repeat(25))).toBe(false);
  });
});
