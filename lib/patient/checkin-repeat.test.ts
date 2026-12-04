import { describe, expect, it } from "vitest";
import { ApiError } from "@/lib/api/errors";
import type { Medication, MedicationIntake } from "@/lib/api/patient-types";
import { doseAnswers, doseTime, dueMedications, intakesOn, medicationsOn, recordDoses, repeatClosedBy, showRepeatYesterday, stepMedicines } from "./checkin-repeat";
import { localDay } from "./format";

const DAY = "2026-12-04";

const medication = (id: string, extra: Partial<Medication> = {}): Medication => ({
  id, name: `Med ${id}`, dosage: null, frequency: null, instructions: null, startDate: "2026-11-01", endDate: null, ...extra,
});
const intake = (medicationId: string, scheduledAt = `${DAY}T12:00:00.000Z`): MedicationIntake => ({
  id: `i-${medicationId}`, medicationId, scheduledAt, status: "TAKEN", takenAt: null,
});

describe("showRepeatYesterday", () => {
  it("is shown only when the server allows repeating yesterday and the one-tap has not been refused", () => {
    expect(showRepeatYesterday({ canRepeatYesterday: true, closed: false })).toBe(true);
  });

  it("is hidden (not disabled) when the server says no, when the answer is still loading, or after a refusal", () => {
    expect(showRepeatYesterday({ canRepeatYesterday: false, closed: false })).toBe(false);
    expect(showRepeatYesterday({ canRepeatYesterday: undefined, closed: false })).toBe(false);
    expect(showRepeatYesterday({ canRepeatYesterday: true, closed: true })).toBe(false);
  });
});

describe("repeatClosedBy", () => {
  it("closes the one-tap for the two refusal codes only", () => {
    expect(repeatClosedBy(new ApiError("x", 404, "NO_PREVIOUS_CHECKIN"))).toBe(true);
    expect(repeatClosedBy(new ApiError("x", 409, "PREVIOUS_CHECKIN_ALERT"))).toBe(true);
    expect(repeatClosedBy(new ApiError("x", 500, "SERVER"))).toBe(false);
    expect(repeatClosedBy(new Error("network"))).toBe(false);
    expect(repeatClosedBy(null)).toBe(false);
  });
});

describe("medication dates", () => {
  it("keeps only the medicines active on the day (start and end included, timestamps accepted)", () => {
    const meds = [
      medication("early", { startDate: "2026-11-01", endDate: "2026-12-03" }),
      medication("open", { startDate: "2026-12-04T08:00:00.000Z", endDate: null }),
      medication("future", { startDate: "2026-12-05" }),
      medication("last", { startDate: "2026-11-01", endDate: "2026-12-04" }),
    ];
    expect(medicationsOn(meds, DAY).map((med) => med.id)).toEqual(["open", "last"]);
  });

  it("dueMedications drops the active medicines already logged that day", () => {
    const meds = [medication("a"), medication("b"), medication("c", { endDate: "2026-12-01" })];
    expect(dueMedications(meds, [intake("b")], DAY).map((med) => med.id)).toEqual(["a"]);
    expect(dueMedications(meds, [], DAY).map((med) => med.id)).toEqual(["a", "b"]);
  });
});

describe("stepMedicines", () => {
  it("asks about nothing while today's doses have not loaded (a failed read must not ask again)", () => {
    expect(stepMedicines([medication("a")], undefined, DAY)).toEqual([]);
  });

  it("lists the active medicines once the doses are known, logged or not", () => {
    expect(stepMedicines([medication("a"), medication("b", { endDate: "2026-11-30" })], [intake("a")], DAY).map((med) => med.id)).toEqual(["a"]);
  });
});

describe("intakesOn", () => {
  it("keeps the doses whose local day is the day, whatever the UTC clock says", () => {
    const local = new Date(2026, 11, 4, 0, 30).toISOString();
    const earlier = new Date(2026, 11, 3, 23, 30).toISOString();
    expect(intakesOn([intake("a", local), intake("b", earlier)], DAY).map((row) => row.medicationId)).toEqual(["a"]);
  });
});

describe("doseTime", () => {
  it("is local noon of the day, so it falls on that local day in any time zone", () => {
    const when = new Date(doseTime(DAY));
    expect(when.getHours()).toBe(12);
    expect(localDay(when)).toBe(DAY);
  });
});

describe("doseAnswers", () => {
  it("keeps only the answers for medicines still due (answers filtered by the current list)", () => {
    expect(doseAnswers({ a: "TAKEN", gone: "MISSED" }, [medication("a")])).toEqual([{ medicationId: "a", status: "TAKEN" }]);
  });
});

describe("recordDoses", () => {
  it("posts one at a time, in order, and returns only the ones that failed (the rest keep going)", async () => {
    const order: string[] = [];
    const failed = await recordDoses(
      [{ medicationId: "a", status: "TAKEN" }, { medicationId: "b", status: "MISSED" }, { medicationId: "c", status: "SKIPPED" }],
      async ({ medicationId }) => {
        order.push(`start ${medicationId}`);
        await Promise.resolve();
        order.push(`end ${medicationId}`);
        if (medicationId === "b") throw new Error("offline");
      },
    );
    expect(order).toEqual(["start a", "end a", "start b", "end b", "start c", "end c"]);
    expect(failed).toEqual([{ medicationId: "b", status: "MISSED" }]);
  });
});
