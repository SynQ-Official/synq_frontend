import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { closeCrisis, getCrisis, guardedPatient, openCrisis, resetCrisis } from "@/lib/patient/crisis-store";
import { clearTokens, saveTokens } from "./tokens";

const CRISIS = { level: "CRISIS", emergencyResources: ["Samaritans 116 123"] };

/** A request the test resolves by hand, so the sign-out can happen while it is in flight. */
function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((done) => { resolve = done; });
  return { promise, resolve };
}

/** Minimal Web Storage, enough for purgePatientData and saveTokens. */
function memoryStorage() {
  const data = new Map<string, string>();
  return {
    get length() { return data.size; },
    key: (index: number) => [...data.keys()][index] ?? null,
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => { data.set(key, value); },
    removeItem: (key: string) => { data.delete(key); },
  };
}

const token = (user: string) => ({ access_token: `token-${user}`, user: { id: user, nickname: "n" } });

beforeEach(() => {
  closeCrisis();
  vi.stubGlobal("window", { localStorage: memoryStorage(), sessionStorage: memoryStorage() });
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("clearTokens drops the crisis", () => {
  it("an open crisis", () => {
    openCrisis({ surface: "patient", resources: ["x"] });
    clearTokens();
    expect(getCrisis()).toBeNull();
  });

  it("a report still in flight", async () => {
    const reply = deferred<{ support: typeof CRISIS }>();
    const pending = guardedPatient(() => reply.promise);
    clearTokens();
    reply.resolve({ support: CRISIS });
    await pending;
    expect(getCrisis()).toBeNull();
  });
});

describe("saveTokens", () => {
  it("a same-owner token refresh keeps an open crisis and an in-flight report", async () => {
    saveTokens(token("u1"));
    openCrisis({ surface: "patient", resources: ["x"] });
    const reply = deferred<{ support: typeof CRISIS }>();
    const pending = guardedPatient(() => reply.promise);

    saveTokens(token("u1")); // refresh: the same patient
    reply.resolve({ support: CRISIS });
    await pending;

    // Kept: the in-flight report was applied (it replaces the open crisis with its own resources).
    expect(getCrisis()).toMatchObject({ surface: "patient", resources: CRISIS.emergencyResources });
  });

  it("a different owner drops the open crisis and the in-flight report", async () => {
    saveTokens(token("u1"));
    openCrisis({ surface: "patient", resources: ["x"] });
    const reply = deferred<{ support: typeof CRISIS }>();
    const pending = guardedPatient(() => reply.promise);

    saveTokens(token("u2"));
    reply.resolve({ support: CRISIS });
    await pending;

    expect(getCrisis()).toBeNull();
  });
});

describe("authApi.logout drops the crisis", () => {
  it("an open crisis and a report in flight", async () => {
    const { authApi } = await import("./auth");
    vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify({ message: "ok" }), { status: 200 })));
    openCrisis({ surface: "patient", resources: ["x"] });
    const reply = deferred<{ support: typeof CRISIS }>();
    const pending = guardedPatient(() => reply.promise);

    await authApi.logout();
    reply.resolve({ support: CRISIS });
    await pending;

    expect(getCrisis()).toBeNull();
  });
});

describe("resetCrisis", () => {
  it("is what clearTokens calls: an in-flight report started before it is dropped", async () => {
    const reply = deferred<{ support: typeof CRISIS }>();
    const pending = guardedPatient(() => reply.promise);
    resetCrisis();
    reply.resolve({ support: CRISIS });
    await pending;
    expect(getCrisis()).toBeNull();
  });
});
