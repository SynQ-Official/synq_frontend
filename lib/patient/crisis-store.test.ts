import { beforeEach, describe, expect, it } from "vitest";
import { ApiError } from "@/lib/api/errors";
import {
  closeCrisis, familyCrisisFrom, getCrisis, guardedFamily, guardedPatient, openCrisis, patientCrisisFrom, reportFamilySupport,
  reportPatientSupport, resetCrisis, subscribeCrisis,
} from "./crisis-store";

const CRISIS = { level: "CRISIS", emergencyResources: ["Samaritans 116 123"] };
const ELEVATED = { level: "ELEVATED", emergencyResources: ["Samaritans 116 123"] };

beforeEach(() => closeCrisis());

describe("patientCrisisFrom", () => {
  it("reads the top-level support of a patient check-in or journal answer", () => {
    expect(patientCrisisFrom({ data: {}, support: CRISIS })).toEqual({ surface: "patient", resources: CRISIS.emergencyResources });
    expect(patientCrisisFrom({ id: "e1", support: CRISIS })).toEqual({ surface: "patient", resources: CRISIS.emergencyResources });
  });

  it("is null for ELEVATED and for answers without support", () => {
    expect(patientCrisisFrom({ support: ELEVATED })).toBeNull();
    expect(patientCrisisFrom({ data: {} })).toBeNull();
  });
});

describe("familyCrisisFrom reads the real family response shapes", () => {
  it("check-in: top-level support", () => {
    expect(familyCrisisFrom({ data: { id: "o1" }, support: CRISIS }, "child-1")).toEqual({ surface: "family", childId: "child-1" });
  });

  it("note (createJournal): support inside data", () => {
    expect(familyCrisisFrom({ data: { id: "n1", support: CRISIS } }, "child-1")).toEqual({ surface: "family", childId: "child-1" });
  });

  it("evening: the note's support sits inside note (note = saved.data)", () => {
    expect(familyCrisisFrom({ data: { id: "o1" }, note: { id: "n1", support: CRISIS } }, "child-1")).toEqual({ surface: "family", childId: "child-1" });
  });

  it("parent's own note: top-level URGENT", () => {
    expect(familyCrisisFrom({ data: { id: "p1" }, support: { level: "URGENT", emergencyResources: [] } })).toEqual({ surface: "family", childId: undefined });
  });

  it("ELEVATED and missing support are null", () => {
    expect(familyCrisisFrom({ data: { id: "n1", support: ELEVATED } })).toBeNull();
    expect(familyCrisisFrom({ data: { id: "n1" }, note: null })).toBeNull();
  });
});

describe("crisis store", () => {
  it("opens, reports the surface, and closes", () => {
    openCrisis({ surface: "patient", resources: ["x"] });
    expect(getCrisis()).toMatchObject({ surface: "patient", resources: ["x"] });
    closeCrisis();
    expect(getCrisis()).toBeNull();
  });

  it("notifies subscribers when opened and closed", () => {
    let calls = 0;
    const unsubscribe = subscribeCrisis(() => { calls += 1; });
    openCrisis({ surface: "family", childId: "c" });
    closeCrisis();
    unsubscribe();
    expect(calls).toBe(2);
  });

  it("report helpers open the crisis and return the response untouched", () => {
    const response = { data: { id: "n1" }, support: CRISIS };
    expect(reportPatientSupport(response)).toBe(response);
    expect(getCrisis()).toMatchObject({ surface: "patient" });
    closeCrisis();
    reportFamilySupport(response, "child-9");
    expect(getCrisis()).toMatchObject({ surface: "family", childId: "child-9" });
  });

  it("a response without crisis leaves the store alone", () => {
    reportPatientSupport({ support: ELEVATED });
    expect(getCrisis()).toBeNull();
  });

  it("resetCrisis clears an open crisis", () => {
    openCrisis({ surface: "patient", resources: ["x"] });
    resetCrisis();
    expect(getCrisis()).toBeNull();
  });
});

/** A request the test resolves by hand, so the sign-out can happen while it is in flight. */
function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((done) => { resolve = done; });
  return { promise, resolve };
}

describe("guarded requests: a report that resolves after sign-out is dropped", () => {
  it("a patient crisis resolving in the same session opens Crisis Mode", async () => {
    const reply = deferred<{ support: typeof CRISIS }>();
    const pending = guardedPatient(() => reply.promise);
    reply.resolve({ support: CRISIS });
    await expect(pending).resolves.toEqual({ support: CRISIS });
    expect(getCrisis()).toMatchObject({ surface: "patient" });
  });

  it("a patient crisis resolving after resetCrisis (sign-out) is dropped", async () => {
    const reply = deferred<{ support: typeof CRISIS }>();
    const pending = guardedPatient(() => reply.promise);
    resetCrisis(); // sign-out while the request is in flight
    reply.resolve({ support: CRISIS });
    await pending;
    expect(getCrisis()).toBeNull();
  });

  it("a family crisis started before sign-out is dropped; one started after is reported", async () => {
    const before = deferred<{ data: { support: typeof CRISIS } }>();
    const stale = guardedFamily(() => before.promise, "child-1");
    resetCrisis();
    before.resolve({ data: { support: CRISIS } });
    await stale;
    expect(getCrisis()).toBeNull();

    const after = deferred<{ data: { support: typeof CRISIS } }>();
    const fresh = guardedFamily(() => after.promise, "child-2");
    after.resolve({ data: { support: CRISIS } });
    await fresh;
    expect(getCrisis()).toMatchObject({ surface: "family", childId: "child-2" });
  });

  it("a failed request is passed on unchanged", async () => {
    const failure = new Error("offline");
    await expect(guardedPatient(() => Promise.reject(failure))).rejects.toBe(failure);
  });

  it("a flagged care message (URGENT, as sendMessage answers) opens the patient crisis", async () => {
    const URGENT = { level: "URGENT", emergencyResources: ["Samaritans 116 123"] };
    await guardedPatient(async () => ({ monitoringNotice: {}, data: {}, support: URGENT }));
    expect(getCrisis()).toMatchObject({ surface: "patient", resources: URGENT.emergencyResources });
  });

  it("an ordinary care message opens nothing", async () => {
    await guardedPatient(async () => ({ monitoringNotice: {}, data: {} }));
    expect(getCrisis()).toBeNull();
  });

  it("a flagged care message refused as unverified still opens the patient crisis, and the refusal is passed on", async () => {
    const URGENT = { level: "URGENT", emergencyResources: ["Samaritans 116 123"] };
    const refusal = new ApiError("unverified", 403, "EMAIL_NOT_VERIFIED", { support: URGENT });
    await expect(guardedPatient(() => Promise.reject(refusal))).rejects.toBe(refusal);
    expect(getCrisis()).toMatchObject({ surface: "patient", resources: URGENT.emergencyResources });
  });
});
