import type { CheckinInput } from "@/lib/api/patient";
import { addDaysLocal, localDay } from "@/lib/patient/format";

/**
 * Repair mode: the patient has checked in before, but not yesterday nor the day before. `lastCheckinDate` is the latest
 * earlier check-in from the API: null for a first-ever check-in, undefined when it could not be read (both take the
 * normal flow).
 */
export function isRepairMode(lastCheckinDate: string | null | undefined, now: Date = new Date()): boolean {
  if (!lastCheckinDate) return false;
  const last = lastCheckinDate.slice(0, 10);
  if (last >= localDay(now)) return false;
  const recent = new Set([localDay(addDaysLocal(now, -1)), localDay(addDaysLocal(now, -2))]);
  return !recent.has(last);
}

/** The body of a submit. Focus is left out when unanswered: the API refuses an explicit null. Goals only when sent. */
export function checkinPayload(
  answers: { mood: number; energy: number; focus?: number; sleepHours: number },
  goals: { title: string }[] | null,
): CheckinInput {
  return {
    mood: answers.mood,
    energy: answers.energy,
    ...(answers.focus === undefined ? {} : { focus: answers.focus }),
    sleepHours: answers.sleepHours,
    ...(goals ? { goals } : {}),
  };
}
