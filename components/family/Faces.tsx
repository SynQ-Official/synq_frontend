"use client";

import { familyApi } from "@/lib/family/api";
import { localDate, reportRange, weekMoods } from "@/lib/family/logic";
import { moodForLevel } from "@/lib/patient/moods";
import { MoodEmoji } from "@/components/patient/ui/MoodEmoji";
import { MoodPicker } from "@/components/patient/ui/MoodPicker";
import { cn } from "@/lib/utils";
import { choiceClass, skeletonClass, useFamilyCopy, useLoad } from "./ui";

/** A 1..5 level (rounded and clamped by moodForLevel) as a drawn face; a neutral dashed circle when there is no reading. */
export function Face({ level, className }: { level: number | null | undefined; className?: string }) {
  const mood = moodForLevel(level);
  if (mood) return <MoodEmoji level={mood} className={className} />;
  return (
    <span aria-hidden className={cn("inline-flex shrink-0 items-center justify-center leading-none text-ink-subtle", className)}>
      <svg viewBox="0 0 32 32" width="1em" height="1em" fill="none" stroke="currentColor" strokeWidth={1.75} strokeDasharray="3 3">
        <circle cx="16" cy="16" r="14.25" />
      </svg>
    </span>
  );
}

/** The last seven local days of a child's parent check-ins: one face per day, today highlighted. Errors show nothing. */
export function WeekStrip({ childId, version, bare = false }: { childId: string; version?: string | number; bare?: boolean }) {
  const { t, lang } = useFamilyCopy();
  const week = useLoad(() => {
    const { from, to } = reportRange(7, localDate());
    return familyApi.checkins(childId, from, to).then((r) => r.data.parent);
  }, [childId, version]);

  if (week.loading) return bare ? <div aria-hidden className="h-24 animate-pulse rounded-xl bg-surface-muted motion-reduce:animate-none" /> : <div aria-hidden className={cn(skeletonClass, "h-28")} />;
  if (week.error || !week.data) return null;

  const today = localDate();
  const days = weekMoods(week.data.map((o) => ({ date: o.date, mood: o.mood })), today);
  const list = (
    <ol className="grid grid-cols-7 gap-1.5 sm:gap-2">
      {days.map((d) => {
          const loc = lang === "ar" ? "ar" : "en";
          const at = new Date(`${d.date}T12:00:00`);
          const weekday = at.toLocaleDateString(loc, { weekday: lang === "ar" ? "narrow" : "short" });
          const weekdayFull = at.toLocaleDateString(loc, { weekday: "long" });
          const isToday = d.date === today;
          const label = d.mood !== null ? t.checkin.levels[Math.round(d.mood) - 1] : d.recorded ? t.week.noMood : t.week.none;
          const mark = d.mood !== null ? String(Math.round(d.mood)) : d.recorded ? "✓" : "–";
          return (
            <li key={d.date} aria-current={isToday ? "date" : undefined}
              className={cn("flex min-w-0 flex-col items-center gap-1 rounded-xl py-2", isToday && "bg-teal-50")}>
              <span aria-hidden className={cn("max-w-full truncate text-[0.6875rem] font-medium", isToday ? "font-semibold text-teal-800" : "text-ink-subtle")}>{weekday}</span>
              <Face level={d.mood} className="text-[1.75rem]" />
              <span aria-hidden className="text-xs tabular-nums text-ink-muted">{mark}</span>
              <span className="sr-only">{`${weekdayFull}${isToday ? ` (${t.journal.today})` : ""}: ${label}`}</span>
            </li>
          );
        })}
    </ol>
  );
  if (bare) return list;
  return (
    <section aria-label={t.week.title} className="min-w-0">
      <h3 className="text-sm font-medium text-ink-soft">{t.week.title}</h3>
      <div className="mt-3">{list}</div>
    </section>
  );
}

/** A 1..5 answer picked with the five faces, plus "I don't know". undefined = not answered (nothing pressed). */
export function ScaleChoice({ legend, value, onChange }: { legend: string; value: number | null | undefined; onChange: (n: number | null) => void }) {
  const { t } = useFamilyCopy();
  return (
    <fieldset className="min-w-0">
      <legend className="text-sm font-medium text-ink">{legend}</legend>
      <div className="mt-2">
        <MoodPicker size="md" bordered value={value ? value * 2 : null} onChange={(score) => onChange(score / 2)} labels={t.checkin.levels} ariaLabel={legend} />
      </div>
      <button type="button" aria-pressed={value === null} onClick={() => onChange(null)} className={cn(choiceClass(value === null), "mt-2")}>
        {t.checkin.unknown}
      </button>
    </fieldset>
  );
}
