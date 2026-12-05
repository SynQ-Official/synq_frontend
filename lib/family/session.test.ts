import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { closeCrisis, getCrisis, guardedFamily, openCrisis } from "@/lib/patient/crisis-store";
import { familyCompleteTwoFactor, familyRegister, familySession, familySignIn, familySignOut, refreshFamilySession } from "./session";

const CRISIS = { support: { level: "CRISIS", emergencyResources: [] } };

function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((done) => { resolve = done; });
  return { promise, resolve };
}

/** The family gateway: each action answers with the given status and body. */
function gateway(answers: Record<string, { status: number; body?: unknown }>) {
  vi.stubGlobal("fetch", vi.fn(async (url: string) => {
    const action = url.split("/").pop()!;
    const { status, body } = answers[action] ?? { status: 200, body: {} };
    return new Response(JSON.stringify(body ?? {}), { status, headers: { "Content-Type": "application/json" } });
  }));
}

const ok = (access_token = "tok") => ({ status: 200, body: { access_token } });

beforeEach(() => closeCrisis());
afterEach(() => vi.unstubAllGlobals());

describe("family sign-out drops the crisis", () => {
  it("explicit sign-out (and account deletion, which signs out) clears an open SOS", async () => {
    gateway({ logout: { status: 200 } });
    openCrisis({ surface: "family", childId: "child-A" });
    await familySignOut();
    expect(getCrisis()).toBeNull();
  });

  it("even when the logout call fails (account already deleted)", async () => {
    gateway({ logout: { status: 401, body: { message: "gone" } } });
    openCrisis({ surface: "family", childId: "child-A" });
    await expect(familySignOut()).rejects.toThrow();
    expect(getCrisis()).toBeNull();
  });

  it("drops a report still in flight", async () => {
    gateway({ logout: { status: 200 } });
    const pending = deferred<object>();
    const report = guardedFamily(() => pending.promise, "child-A");
    await familySignOut();
    pending.resolve(CRISIS);
    await report;
    expect(getCrisis()).toBeNull();
  });
});

describe("refused refresh, then a new parent signs in", () => {
  it.each([
    ["sign-in", () => familySignIn("b@x.io", "pw")],
    ["register", () => familyRegister({ email: "b@x.io", password: "pw", firstName: "B", lastName: "B", lang: "en", termsVersion: "1" })],
  ])("%s drops parent A's open and in-flight crisis", async (_, signIn) => {
    gateway({ refresh: { status: 401, body: { message: "expired" } }, login: ok(), register: ok() });
    openCrisis({ surface: "family", childId: "child-A" });
    const pending = deferred<object>();
    const report = guardedFamily(() => pending.promise, "child-A");

    expect(await refreshFamilySession()).toBe(false);
    expect(familySession.state()).toBe(false);
    expect(getCrisis()).not.toBeNull(); // a refused refresh alone wipes nothing (it may be a 5xx)

    await signIn();
    expect(getCrisis()).toBeNull();
    pending.resolve(CRISIS);
    await report;
    expect(getCrisis()).toBeNull();
  });

  it("two-factor completion drops it too", async () => {
    gateway({ login: { status: 200, body: { requires_2fa: true, temp_token: "t" } }, "login-2fa": ok() });
    expect(await familySignIn("b@x.io", "pw")).toBe("two_factor_required");
    openCrisis({ surface: "family", childId: "child-A" });
    await familyCompleteTwoFactor("123456");
    expect(getCrisis()).toBeNull();
  });

  it("an outage (5xx) on refresh keeps the crisis", async () => {
    gateway({ refresh: { status: 503, body: { message: "down" } } });
    openCrisis({ surface: "family", childId: "child-A" });
    await refreshFamilySession();
    expect(getCrisis()).not.toBeNull();
  });
});
