import type { RoutineSlot, RoutineStep } from "./api";

/** The order the slots happen in a day. */
export const ROUTINE_SLOT_ORDER: RoutineSlot[] = ["MORNING", "HOMEWORK", "TRANSITION", "BEDTIME"];

/** One step at a time: while a tick is saving, every step is locked so two quick taps cannot race. */
export function canToggleRoutine(busy: string | null): boolean {
  return busy === null;
}

/** A CALM day names the one thing to do beyond the steps: tell the care team when short sleep with high energy goes on. */
export function showCalmCareLine(mode: string | null | undefined): boolean {
  return mode === "CALM";
}

/** The steps grouped by slot, in the day's order; slots without steps are left out. */
export function routineBySlot(steps: readonly RoutineStep[]): { slot: RoutineSlot; steps: RoutineStep[] }[] {
  return ROUTINE_SLOT_ORDER
    .map((slot) => ({ slot, steps: steps.filter((step) => step.slot === slot) }))
    .filter((group) => group.steps.length > 0);
}
