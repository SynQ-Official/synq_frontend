import { ApiError } from "@/lib/api/errors";
import type { IntakeStatus, Medication, MedicationIntake } from "@/lib/api/patient-types";
import { localDay } from "@/lib/patient/format";

/** The one-tap is refused for these two codes; the patient sees no reason, the button just goes. */
const REFUSED_CODES = new Set(["NO_PREVIOUS_CHECKIN", "PREVIOUS_CHECKIN_ALERT"]);

export type DoseAnswer = { medicationId: string; status: IntakeStatus };

/** "Same as yesterday" is shown only when the server allows it and the patient has not been refused today. */
export function showRepeatYesterday({ canRepeatYesterday, closed }: { canRepeatYesterday: boolean | undefined; closed: boolean }): boolean {
  return canRepeatYesterday === true && !closed;
}

export function repeatClosedBy(error: unknown): boolean {
  return error instanceof ApiError && REFUSED_CODES.has(error.code ?? "");
}

/** The medicines whose prescribed window includes the day (dates compared by their YYYY-MM-DD part). */
export function medicationsOn(medicines: Medication[], day: string): Medication[] {
  return medicines.filter((medication) => {
    const started = medication.startDate.slice(0, 10) <= day;
    const ended = medication.endDate !== null && medication.endDate.slice(0, 10) < day;
    return started && !ended;
  });
}

/** The active medicines on the day with no dose logged that day: only these are asked about. */
export function dueMedications(medicines: Medication[], intakes: MedicationIntake[], day: string): Medication[] {
  const logged = new Set(intakes.map((intake) => intake.medicationId));
  return medicationsOn(medicines, day).filter((medication) => !logged.has(medication.id));
}

/**
 * The medicines the check-in asks about. Nothing is asked while today's doses are unknown (a failed read must never make
 * the patient answer again for a dose already logged).
 */
export function stepMedicines(medicines: Medication[], doses: MedicationIntake[] | undefined, day: string): Medication[] {
  return doses === undefined ? [] : medicationsOn(medicines, day);
}

/** The doses whose local day is the day: the API reads a UTC range, so the range is wider and filtered here. */
export function intakesOn(intakes: MedicationIntake[], day: string): MedicationIntake[] {
  return intakes.filter((intake) => localDay(new Date(intake.scheduledAt)) === day);
}

/** The answers still to send: only for medicines that are due on the day. */
export function doseAnswers(answers: Record<string, IntakeStatus>, due: Medication[]): DoseAnswer[] {
  return due.filter((medication) => answers[medication.id] !== undefined).map((medication) => ({ medicationId: medication.id, status: answers[medication.id] }));
}

/**
 * The dose time of a medication question: local noon of the day. The API keys a dose on medication and time, so logging
 * again for the day updates the same dose and a reopened or resubmitted check-in never duplicates it.
 */
export function doseTime(day: string): string {
  const [year, month, date] = day.split("-").map(Number);
  return new Date(year, month - 1, date, 12).toISOString();
}

/** Posts the answers one at a time, in order. A failed post never stops the others; the failed answers are returned. */
export async function recordDoses(entries: DoseAnswer[], log: (entry: DoseAnswer) => Promise<unknown>): Promise<DoseAnswer[]> {
  const failed: DoseAnswer[] = [];
  for (const entry of entries) {
    try {
      await log(entry);
    } catch {
      failed.push(entry);
    }
  }
  return failed;
}
