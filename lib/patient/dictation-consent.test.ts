import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/api/tokens", () => ({ sessionKey: (base: string) => `${base}:user-1` }));

import { dictationConsented, grantDictationConsent, watchDictationConsent, withdrawDictationConsent } from "./dictation-consent";

const store = new Map<string, string>();
let listener: ((event: { key: string | null }) => void) | null = null;

beforeEach(() => {
  store.clear();
  listener = null;
  vi.stubGlobal("window", {
    addEventListener: (_: string, fn: typeof listener) => void (listener = fn),
    removeEventListener: () => void (listener = null),
    localStorage: {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => void store.set(key, value),
      removeItem: (key: string) => void store.delete(key),
    },
  });
});

describe("dictation consent", () => {
  it("is off by default, per patient on this device", () => {
    expect(dictationConsented()).toBe(false);
  });

  it("is stored under the patient's key once granted, and removed when withdrawn", () => {
    grantDictationConsent();
    expect(store.get("synq_dictation_consent:user-1")).toBe("1");
    expect(dictationConsented()).toBe(true);

    withdrawDictationConsent();
    expect(store.has("synq_dictation_consent:user-1")).toBe(false);
    expect(dictationConsented()).toBe(false);
  });

  it("tells the screen when consent changes in another tab, and only for this key", () => {
    const seen: number[] = [];
    const stop = watchDictationConsent(() => seen.push(1));
    listener?.({ key: "synq_dictation_consent:user-1" });
    listener?.({ key: "synq_journal_draft:user-1" });
    expect(seen).toEqual([1]);
    stop();
    expect(listener).toBeNull();
  });
});
