import type { SparkGuardMode, SparkSuggestion } from "@/lib/api/patient-types";

/** LOW_ENERGY suggestions: shown under the task list as well as in the empty state, so a list never hides them. */
export function lowEnergyHints(mode: SparkGuardMode | undefined, suggestions: readonly SparkSuggestion[]): SparkSuggestion[] {
  return mode === "LOW_ENERGY" ? [...suggestions] : [];
}

/** What the home card shows. Decided here so the card only renders it. */
export type SparkCardState = "loading" | "unavailable" | "calm" | "empty" | "list";

export function sparkCardState(input: { hasView: boolean; error: boolean; mode?: SparkGuardMode; degraded: boolean; todayCount: number }): SparkCardState {
  if (!input.hasView) return input.error ? "unavailable" : "loading";
  if (input.mode === "CALM") return "calm";
  if (input.error || (input.degraded && input.todayCount === 0)) return "unavailable";
  return input.todayCount === 0 ? "empty" : "list";
}

/**
 * Which parts of the Spark page are shown. CALM hides the timer, the how card, undo and any engine notice;
 * a flagged text never shows the engine notice either.
 */
export function sparkPanels(input: { hasView: boolean; mode?: SparkGuardMode; flagged?: boolean }) {
  const calm = input.mode === "CALM";
  return {
    timer: input.hasView && !calm,
    how: input.hasView && !calm,
    undo: !calm,
    notice: input.hasView && !calm && !input.flagged,
  };
}

/** The step a LOW_ENERGY task shows: the first one not done, or the last one once all are done (so it can be unticked). */
export function firstStepIndex(steps: readonly { done: boolean }[]): number {
  if (steps.length === 0) return -1;
  const undone = steps.findIndex((step) => !step.done);
  return undone === -1 ? steps.length - 1 : undone;
}
