import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Profile } from "@/lib/api/patient-types";
import { clearTokens, PROFILE_CACHE_KEY, saveTokens } from "@/lib/api/tokens";
import { readCachedProfile, writeCachedProfile } from "./profile-cache";

/** Minimal Web Storage, enough for saveTokens and the profile cache. */
function memoryStorage() {
  const data = new Map<string, string>();
  return {
    get length() { return data.size; },
    key: (index: number) => [...data.keys()][index] ?? null,
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => { data.set(key, value); },
    removeItem: (key: string) => { data.delete(key); },
    has: (key: string) => data.has(key),
  };
}

const profile = { id: "user-1", nickname: "n" } as Profile;

let local: ReturnType<typeof memoryStorage>;
let session: ReturnType<typeof memoryStorage>;

beforeEach(() => {
  local = memoryStorage();
  session = memoryStorage();
  vi.stubGlobal("window", { localStorage: local, sessionStorage: session });
  saveTokens({ access_token: "token-1", user: { id: "user-1", nickname: "n" } });
});

afterEach(() => {
  clearTokens();
  vi.unstubAllGlobals();
});

describe("profile cache", () => {
  it("keeps the profile in sessionStorage, never in localStorage", () => {
    writeCachedProfile(profile);
    expect(session.has(PROFILE_CACHE_KEY)).toBe(true);
    expect(local.has(PROFILE_CACHE_KEY)).toBe(false);
    expect(readCachedProfile()?.id).toBe("user-1");
  });

  it("is dropped with the session", () => {
    writeCachedProfile(profile);
    clearTokens();
    expect(session.has(PROFILE_CACHE_KEY)).toBe(false);
    expect(readCachedProfile()).toBeUndefined();
  });
});
