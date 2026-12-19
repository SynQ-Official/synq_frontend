"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { WordReveal } from "@/components/home/AnimationUtilities";
import { ACCENT_LIGHT, DISPLAY_PAGE, SERIF } from "@/components/home/typography";
import { Veil } from "@/components/home/Veil";
import { Skeleton } from "@/components/patient/ui/primitives";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/contexts/LanguageContext";
import { useCheckinHistory, useTodayCheckin } from "@/hooks/patient/useCheckin";
import { usePatient } from "@/hooks/patient/usePatient";
import { useCalmTrack } from "@/hooks/useCalmTrack";
import { usePatientCopy } from "@/hooks/usePatientCopy";
import { dayPart, formatDay } from "@/lib/patient/format";
import { EASE_OUT } from "@/lib/motion";
import { cn } from "@/lib/utils";

const PLAYED_KEY = "synq_day_welcome_played";
const DAY_MS = 86_400_000;

/** The full entrance plays once per browser session; later visits to Home only settle in. */
function alreadyPlayed() {
  try {
    return window.sessionStorage.getItem(PLAYED_KEY) === "1";
  } catch {
    return false;
  }
}

/** `value` is null when the history could not load: a dash, never a discouraging 0. */
function Stat({ value, label, loading }: { value: number | null; label: string; loading: boolean }) {
  return (
    <div className="flex items-baseline gap-2.5 text-[0.9375rem] text-ink-soft">
      {loading ? <Skeleton className="h-7 w-9 self-center" /> : <span className={cn(SERIF, "text-[1.75rem] font-light leading-none tabular-nums text-ink")}>{value === null ? "—" : value}</span>}
      {label}
    </div>
  );
}

/**
 * The welcome after sign-in, opened like the public home: one large line in the serif, over the veil that folds once a
 * day. Today's fold is the gold one and stands at the height of today's mood (in the middle until the check-in). The
 * day's readings (`children`) sit on it. It is still under reduced motion and on the calm tracks.
 */
export function DayWelcome({ children }: { children: ReactNode }) {
  const copy = usePatientCopy();
  const { language } = useLanguage();
  const { name, profile } = usePatient();
  const reduce = useReducedMotion();
  // Schizophrenia / psychosis tracks: nothing rises, scales or floats, entrances are a calm fade.
  const calm = useCalmTrack();
  const today = useTodayCheckin();
  const history = useCheckinHistory(30);
  const [first] = useState(() => typeof window !== "undefined" && !alreadyPlayed());

  useEffect(() => {
    try {
      window.sessionStorage.setItem(PLAYED_KEY, "1");
    } catch {
      /* the entrance simply plays again next time */
    }
  }, []);

  const part = dayPart();
  const checkedIn = Boolean(today.data);
  const w = copy.home.welcome;
  const hero = copy.home.hero;

  // "Good morning, {name}": the lead is revealed word by word, the name rises last in the track's accent.
  const [lead, tail] = copy.shell.greeting[part].split("{name}");
  const delay = first ? 0.45 : 0.05;

  const together = useMemo(() => {
    const since = new Date(profile.memberSince).getTime();
    return Number.isFinite(since) ? Math.max(1, Math.ceil((new Date().getTime() - since) / DAY_MS)) : 1;
  }, [profile.memberSince]);

  const enter = (offset: number) => {
    if (reduce) return {};
    const delay = (first ? 0.6 : 0.1) + offset;
    return calm
      ? { initial: { opacity: 0 }, animate: { opacity: 1 }, transition: { duration: 0.9, ease: "easeOut" as const, delay } }
      : { initial: { opacity: 0, y: 14 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.8, ease: EASE_OUT, delay } };
  };

  /** A word-by-word rise, or a plain fade on the calm tracks. */
  const reveal = (text: string, at: number) =>
    calm ? (
      <motion.span initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.9, ease: "easeOut", delay: at }}>
        {text}
      </motion.span>
    ) : (
      <WordReveal delay={at}>{text}</WordReveal>
    );

  const cta = (
    <Button asChild size="lg" disabled={today.isLoading}>
      <Link href={checkedIn ? "/dashboard/journal" : "/dashboard/check-in"}>
        {checkedIn ? hero.doneCta : hero.readyCta}
        <ArrowRight className="rtl:-scale-x-100" aria-hidden />
      </Link>
    </Button>
  );

  return (
    <div className="mb-8 lg:mb-12">
      <section aria-labelledby="day-welcome-title" className="relative isolate pb-40 pt-6 sm:pb-48 lg:pb-52 lg:pt-8">
        <Veil form="days" still={calm} level={today.data ? (today.data.mood - 1) / 4 : 0.5} className="absolute -bottom-2 start-0 -z-10 h-64 w-full sm:-bottom-10 sm:h-80 lg:h-[24rem] lg:[mask-image:linear-gradient(to_bottom,transparent,#000_45%)]" />
        <div data-tour="welcome">
        <motion.p {...enter(0)} className="text-[0.9375rem] text-ink-soft">
          {formatDay(new Date(), language, { weekday: "long", month: "long", day: "numeric" })}
        </motion.p>
        <h1 id="day-welcome-title" className={cn(DISPLAY_PAGE, "mt-3 text-ink")}>
          {lead.trim() && reveal(lead.trim(), delay)}
          {lead.trim() ? " " : null}
          <span dir="auto" className={ACCENT_LIGHT}>
            {reveal(name, delay + 0.2)}
          </span>
          {tail?.trim() ? reveal(tail.trim(), delay + 0.3) : null}
        </h1>
        <motion.p {...enter(0.15)} className="mt-4 max-w-xl text-base leading-relaxed text-ink-soft sm:text-[1.0625rem]">
          {today.isLoading ? "\u00a0" : checkedIn ? w.doneLine : w.readyLine}
        </motion.p>
        <motion.div {...enter(0.3)} className="mt-6 flex flex-wrap items-center gap-x-8 gap-y-4">
          {cta}
          <Stat value={history.error ? null : history.data?.length ?? 0} label={w.stats.checkins} loading={history.isLoading} />
          <Stat value={together} label={w.stats.together} loading={false} />
        </motion.div>
        </div>
      </section>
      <motion.div {...enter(0.4)} className="relative -mt-12 sm:-mt-28">{children}</motion.div>
    </div>
  );
}
