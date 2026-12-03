"use client";

import { useState } from "react";
import { Check, Circle, ListChecks } from "lucide-react";
import { familyApi, type RoutineStep, type RoutineView } from "@/lib/family/api";
import { localDate } from "@/lib/family/logic";
import { canToggleRoutine, routineBySlot, showCalmCareLine } from "@/lib/family/routine";
import { cn } from "@/lib/utils";
import { Card, CardTitle, Empty, LoadError, Notice, skeletonClass, useFamilyCopy, useLoad } from "./ui";

const NO_STEPS: RoutineView = { data: [], meta: { day: "", mode: null } };

/** The parent's routine for the child today. Steps are ticked here; the server brings the day in line after each observation. */
export function ChildRoutine({ childId, canCheckin }: { childId: string; canCheckin: boolean }) {
  const { t } = useFamilyCopy();
  const today = localDate();
  const routine = useLoad(() => (canCheckin ? familyApi.routine(childId, today) : Promise.resolve(NO_STEPS)), [childId, today, canCheckin]);
  const [busy, setBusy] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  if (!canCheckin) return null;
  if (routine.error) return <LoadError error={routine.error} retry={routine.reload} />;
  if (routine.data === undefined) return <div aria-hidden className={cn(skeletonClass, "h-40")} />;
  const { data: steps, meta } = routine.data;

  async function toggle(step: RoutineStep) {
    if (!canToggleRoutine(busy)) return;
    setBusy(step.id);
    setFailed(false);
    try {
      // The answer is the whole day, so a step removed by the server disappears too.
      routine.setData(await familyApi.setRoutineStep(childId, step.id, step.doneAt === null));
    } catch {
      setFailed(true);
      routine.reload();
    } finally {
      setBusy(null);
    }
  }

  return (
    <Card className="mt-5">
      <CardTitle icon={ListChecks} title={t.routine.title} subtitle={t.routine.lead} />
      {steps.length === 0 ? (
        <Empty icon={ListChecks}>{t.routine.empty}</Empty>
      ) : (
        <div className="space-y-5">
          {routineBySlot(steps).map(({ slot, steps: slotSteps }) => (
            <section key={slot} aria-label={t.routine.slots[slot]}>
              <h3 className="text-sm font-semibold text-ink-soft">{t.routine.slots[slot]}</h3>
              <ul className="mt-2 space-y-2">
                {slotSteps.map((step) => {
                  const done = step.doneAt !== null;
                  return (
                    <li key={step.id}>
                      <button
                        type="button"
                        aria-pressed={done}
                        disabled={!canToggleRoutine(busy)}
                        onClick={() => toggle(step)}
                        className={cn(
                          "flex min-h-11 w-full items-center gap-3 rounded-xl border bg-white p-3 text-start text-sm transition-colors",
                          "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-500 disabled:opacity-60",
                          done ? "border-sage-700/40 bg-sage-50 text-ink-muted line-through" : "border-line text-ink hover:border-teal-300",
                        )}
                      >
                        {done ? <Check aria-hidden className="size-5 shrink-0 text-sage-700" /> : <Circle aria-hidden className="size-5 shrink-0 text-ink-subtle" />}
                        <span className="min-w-0">{t.routine.steps[step.code] ?? step.code}</span>
                        <span className="sr-only">{done ? t.routine.done : t.routine.notDone}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      )}
      {showCalmCareLine(meta.mode) && <p className="mt-4 text-sm text-ink-soft">{t.routine.calmCare}</p>}
      {failed && <div className="mt-3"><Notice kind="error">{t.routine.saveError}</Notice></div>}
    </Card>
  );
}
