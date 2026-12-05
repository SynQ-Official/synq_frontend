import type { Checkin, PatientTrack } from "@/lib/api/patient-types";
import { hasSpark } from "@/lib/api/patient-types";
import { crisisSupport, type SupportAnswer } from "@/lib/patient/support";

/** Spark is re-planned after a saved check-in, for its tracks, and never when the answer is a crisis. */
export function sparkAfterCheckin(track: PatientTrack | undefined, support: SupportAnswer | null): boolean {
  return hasSpark(track) && crisisSupport({ support }) === null;
}

/** Re-plan, then drop the cached view again so the card reads the planned order. A failure leaves the check-in saved. */
export async function replanSparkAfterCheckin(replan: () => Promise<unknown>, invalidate: (prefix: string) => void): Promise<void> {
  try {
    await replan();
  } catch {
    /* the patient can open Spark later; the check-in stays saved */
  }
  invalidate("spark:");
}

export type CheckinSaveDeps<I> = {
  create: (input: I) => Promise<{ data: Checkin; support?: SupportAnswer }>;
  invalidate: (prefix: string) => void;
  replan: () => Promise<unknown>;
};

/**
 * Save the check-in, drop every cached view that it changes (the Spark plan included, so a pre-check-in plan cannot
 * survive a CALM check-in), then start the replan when it applies. `planning` settles when the replan is done.
 */
export async function saveCheckinThenSpark<I>(input: I, track: PatientTrack | undefined, deps: CheckinSaveDeps<I>) {
  const { data, support } = await deps.create(input);
  deps.invalidate("checkins");
  deps.invalidate("reports");
  deps.invalidate("spark:");
  const answer = support ?? null;
  const planning = sparkAfterCheckin(track, answer) ? replanSparkAfterCheckin(deps.replan, deps.invalidate) : null;
  return { checkin: data, support: answer, planning };
}
