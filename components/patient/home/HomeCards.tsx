"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  Activity, BatteryMedium, Brain, CalendarDays, Check, ChevronRight, Clock, HeartPulse,
  Link2, Moon, Target, TrendingUp, Wind, Zap,
} from "lucide-react";
import { SERIF } from "@/components/home/typography";
import { ErrorState, GlassCard, SectionTitle, Skeleton } from "@/components/patient/ui/primitives";
import { ExerciseSession } from "@/components/patient/ui/ExerciseSession";
import { TrendChart } from "@/components/patient/ui/TrendChart";
import { usePatient } from "@/hooks/patient/usePatient";
import { useCheckinHistory, useTodayCheckin } from "@/hooks/patient/useCheckin";
import { useAssignedExercises, useCompleteExercise, useCompletedToday, useExerciseCatalog } from "@/hooks/patient/useCare";
import { useLuminaToday } from "@/hooks/patient/useLumina";
import { showLegacyExercises } from "@/lib/patient/lumina";
import { useLanguage } from "@/contexts/LanguageContext";
import { usePatientCopy } from "@/hooks/usePatientCopy";
import type { Exercise } from "@/lib/api/patient-types";
import { fill } from "@/lib/i18n/patient";
import { addDaysLocal, formatDay, localDay } from "@/lib/patient/format";
import { localizeExercise, suggestedExercises } from "@/lib/patient/exercises";
import { bandLabel, deriveSignals, readWellbeing, WELLBEING_KEYS, type SignalTone, type WellbeingKey } from "@/lib/patient/home";
import { cn } from "@/lib/utils";

const DIM_ICON: Record<WellbeingKey | "consistency", typeof Activity> = {
  mood: HeartPulse, energy: Zap, sleep: Moon, focus: Target, consistency: CalendarDays,
};

const EXERCISE_ICON: Record<Exercise["type"], typeof Activity> = {
  BREATHING: Wind, GROUNDING: Link2, SLEEP: Moon, RELAXATION: BatteryMedium, ACTIVITY: Activity, OTHER: Brain,
};

const TONE_CLASS: Record<SignalTone, string> = {
  positive: "text-teal-600",
  neutral: "text-teal-500",
  attention: "text-gold-600",
};

/** Today's four readings on one sheet: the figure in the serif, a gold thread as long as the figure is high, and its word. */
export function WellbeingCard() {
  const copy = usePatientCopy();
  const today = useTodayCheckin();

  return (
    <GlassCard data-tour="wellbeing" aria-labelledby="wellbeing-title" className="p-0 shadow-[0_24px_60px_-44px_rgb(17_76_97/0.55)]">
      <h2 id="wellbeing-title" className="px-5 pt-5 text-[0.9375rem] text-ink-soft sm:px-7 sm:pt-6">{copy.home.wellbeing.title}</h2>
      {today.error ? (
        <div className="p-5 sm:p-7"><ErrorState onRetry={() => void today.refresh()} /></div>
      ) : (
        <ul className="grid grid-cols-2 pb-5 pt-1 sm:pb-6 lg:grid-cols-4">
          {WELLBEING_KEYS.map((key) => {
            const reading = readWellbeing(key, today.data ?? null);
            return (
              <li key={key} className="min-w-0 border-line px-5 py-3 sm:px-7 even:border-s lg:[&:not(:first-child)]:border-s">
                <p className="text-[0.9375rem] text-ink">{copy.dimensions[key]}</p>
                {today.isLoading ? (
                  <Skeleton className="mt-2 h-10 w-20" />
                ) : (
                  <p className={cn(SERIF, "mt-1.5 text-[2.25rem] font-light leading-none tracking-[-0.03em] tabular-nums text-ink sm:text-[2.75rem] rtl:tracking-normal")}>{reading.display}</p>
                )}
                <span aria-hidden className="mt-4 block h-px bg-line-strong">
                  <span className="block h-0.5 -translate-y-px rounded-full bg-gold transition-[width] duration-700 ease-out-soft motion-reduce:transition-none" style={{ width: `${(reading.value ?? 0) * 10}%` }} />
                </span>
                <p className="mt-2.5 text-[0.875rem] text-ink-soft">{bandLabel(reading, copy)}</p>
              </li>
            );
          })}
        </ul>
      )}
    </GlassCard>
  );
}

/** Seven days of mood with the week-on-week change. */
export function TrendCard() {
  const copy = usePatientCopy();
  const { language } = useLanguage();
  const history = useCheckinHistory(14);

  const { series, percent, hasData } = useMemo(() => {
    const byDay = new Map((history.data ?? []).map((row) => [row.date.slice(0, 10), row.mood]));
    const daily = (offset: number) => localDay(addDaysLocal(new Date(), -offset));
    const week = Array.from({ length: 7 }, (_, i) => {
      const date = addDaysLocal(new Date(), -(6 - i));
      return { label: formatDay(date, language, { weekday: "short" }), value: byDay.get(localDay(date)) ?? null };
    });
    const avg = (values: (number | null)[]) => {
      const nums = values.filter((v): v is number => v !== null);
      return nums.length ? nums.reduce((a, b) => a + b, 0) / nums.length : null;
    };
    const current = avg(week.map((p) => p.value));
    const previous = avg(Array.from({ length: 7 }, (_, i) => byDay.get(daily(7 + i)) ?? null));
    return {
      series: week,
      hasData: week.some((p) => p.value !== null),
      percent: current !== null && previous !== null && previous > 0 ? Math.round(((current - previous) / previous) * 100) : null,
    };
  }, [history.data, language]);

  return (
    <GlassCard data-tour="trend" aria-labelledby="trend-title">
      <SectionTitle
        id="trend-title"
        title={copy.home.trend.title}
        subtitle={copy.home.trend.subtitle}
        action={
          percent !== null && (
            <span className={cn("chip shrink-0", percent >= 0 ? "chip-success" : "chip-pending")}>
              <TrendingUp className={cn("size-3", percent < 0 && "-scale-y-100")} aria-hidden />
              {percent > 0 ? "+" : ""}{percent}% <span className="hidden font-normal sm:inline">{copy.home.trend.vsLast}</span>
            </span>
          )
        }
      />
      {history.error ? (
        <ErrorState onRetry={() => void history.refresh()} />
      ) : history.isLoading ? (
        <Skeleton className="h-44 w-full" />
      ) : hasData ? (
        <TrendChart data={series} height={260} domain={[1, 5]} ticks={[1, 3, 5]} highlightLast />
      ) : (
        <p className="lm-inset px-4 py-10 text-center text-sm text-muted-foreground">{copy.home.trend.empty}</p>
      )}
    </GlassCard>
  );
}

export function SignalsCard() {
  const copy = usePatientCopy();
  const history = useCheckinHistory(14);
  const signals = useMemo(() => deriveSignals(history.data ?? [], copy), [history.data, copy]);
  const loading = history.isLoading;

  return (
    <GlassCard aria-labelledby="signals-title">
      <SectionTitle id="signals-title" title={copy.home.signals.title} />
      {history.error ? (
        <ErrorState onRetry={() => void history.refresh()} />
      ) : loading ? (
        <div className="space-y-3"><Skeleton className="h-12" /><Skeleton className="h-12" /><Skeleton className="h-12" /></div>
      ) : signals.length ? (
        <ul className="-my-2">
          {signals.map((signal, index) => {
            const Icon = DIM_ICON[signal.dimension];
            return (
              <motion.li
                key={signal.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.06, duration: 0.35 }}
                className="flex items-center gap-4 border-line py-3.5 [&:not(:last-child)]:border-b"
              >
                <Icon className={cn("size-5 shrink-0", TONE_CLASS[signal.tone])} strokeWidth={1.5} aria-hidden />
                <p className="min-w-0 text-[0.9375rem] leading-snug text-ink">{signal.text}</p>
              </motion.li>
            );
          })}
        </ul>
      ) : (
        <p className="lm-inset px-4 py-6 text-center text-sm text-muted-foreground">{copy.home.signals.empty}</p>
      )}
    </GlassCard>
  );
}

type PlanRow = { exercise: Exercise; assignmentId?: string; assigned: boolean };

/**
 * Today's plan: what the care team assigned first, then suggestions for this track.
 * Suggestions only when Lumina said NORMAL (fails closed). Assigned exercises always show.
 */
export function PlanCard() {
  const copy = usePatientCopy();
  const { language } = useLanguage();
  const { profile } = usePatient();
  const assigned = useAssignedExercises();
  const catalog = useExerciseCatalog();
  const lumina = useLuminaToday();
  const suggest = showLegacyExercises(lumina.data?.mode);
  const doneToday = useCompletedToday();
  const { complete } = useCompleteExercise();
  const [active, setActive] = useState<PlanRow | null>(null);
  const [open, setOpen] = useState(false);

  const rows = useMemo<PlanRow[]>(() => {
    const own = (assigned.data ?? []).map((item) => ({ exercise: item.exercise, assignmentId: item.id, assigned: true }));
    const taken = new Set(own.map((row) => row.exercise.id));
    const suggested = suggest ? suggestedExercises(catalog.data ?? [], profile.track, undefined, 6)
      .filter((exercise) => !taken.has(exercise.id))
      .map((exercise) => ({ exercise, assigned: false })) : [];
    return [...own, ...suggested].slice(0, 4);
  }, [assigned.data, catalog.data, profile.track, suggest]);

  const loading = assigned.isLoading || catalog.isLoading;
  const localized = active ? localizeExercise(active.exercise, language) : null;

  return (
    <GlassCard data-tour="plan" aria-labelledby="plan-title">
      <SectionTitle id="plan-title" title={copy.home.plan.title} subtitle={copy.home.plan.subtitle} />
      {loading ? (
        <div className="space-y-3"><Skeleton className="h-16" /><Skeleton className="h-16" /><Skeleton className="h-16" /></div>
      ) : rows.length ? (
        <ul className="-mx-3 -my-2 grid sm:grid-cols-2 sm:gap-x-6">
          {rows.map((row) => {
            const item = localizeExercise(row.exercise, language);
            const Icon = EXERCISE_ICON[row.exercise.type];
            const done = doneToday.data?.includes(row.exercise.id) ?? false;
            return (
              <li key={row.exercise.id}>
                <button
                  type="button"
                  onClick={() => {
                    setActive(row);
                    setOpen(true);
                  }}
                  className="group flex w-full cursor-pointer items-center gap-4 rounded-2xl px-3 py-3.5 text-start transition-colors duration-200 hover:bg-teal-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-500"
                >
                  {done ? <Check className="size-5 shrink-0 text-gold-600" strokeWidth={1.75} aria-hidden /> : <Icon className="size-5 shrink-0 text-teal-500" strokeWidth={1.5} aria-hidden />}
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-base text-ink">{item.title}</span>
                    <span className="mt-0.5 flex items-center gap-1.5 text-[0.8125rem] text-muted-foreground">
                      {item.minutes ? <><Clock className="size-3" aria-hidden />{fill(copy.common.min, { n: item.minutes })} · </> : null}
                      {done ? copy.home.plan.completed : row.assigned ? copy.home.plan.assigned : copy.home.plan.suggested}
                    </span>
                  </span>
                  <ChevronRight className="size-4 shrink-0 text-ink-subtle transition-transform group-hover:translate-x-0.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5" aria-hidden />
                </button>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="lm-inset px-4 py-6 text-center text-sm text-muted-foreground">
          {profile.track === "SCHIZOPHRENIA" ? copy.home.plan.emptyPsychosis : copy.home.plan.empty}
        </p>
      )}
      <ExerciseSession
        exercise={localized}
        open={open}
        onClose={() => setOpen(false)}
        onFinish={(durationSeconds) =>
          active ? complete({ exerciseId: active.exercise.id, assignmentId: active.assignmentId, durationSeconds }) : undefined
        }
      />
    </GlassCard>
  );
}
