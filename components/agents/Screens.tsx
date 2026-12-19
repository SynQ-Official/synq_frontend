"use client";

import { HomeSection } from "@/components/home/HomeSection";
import { SectionHeader } from "@/components/home/SectionHeader";
import { BODY, DISPLAY_M, DISPLAY_S } from "@/components/home/typography";
import { useLanguage } from "@/contexts/LanguageContext";
import type { LuminaPreviewCopy, MiraPreviewCopy, PsyPreviewCopy } from "@/lib/i18n/agents";
import { assistantsCopy } from "@/lib/i18n/assistants";
import { EASE_OUT, REVEAL_VIEWPORT, fadeUp } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { AnimatePresence, animate, motion, useInView, useMotionValue, useReducedMotion } from "framer-motion";
import { ShieldCheck } from "lucide-react";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { BrowserFrame } from "./frames";
import { monthSeries, smoothPath } from "./lumina/chartData";
import { CheckinView, GoalsView, JournalView, ReportView, TrendView } from "./lumina/LuminaViews";
import { DaysScreen, HelloScreen, ResultScreen, SafetyScreen } from "./mira/MiraScreens";
import { Avatar } from "./psy/PsyScreens";

/** The product's screens, each staged by one idea. The stages are pictures (aria-hidden): the words beside them say it all. */

type Titles = readonly [string, string];
type Pairs = readonly (readonly [title: string, line: string])[];

const FOCUS = "rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal-500";

/* ─────────── Mira: the conversation is one long sheet, the phone a glass that slides over it ─────────── */

const STOP_MS = 1500;

export function MiraStrip({ id, label, title, steps, copy }: { id: string; label: string; title: Titles; steps: Pairs; copy: MiraPreviewCopy }) {
  const reduce = useReducedMotion();
  const stage = useRef<HTMLDivElement>(null);
  const seen = useInView(stage, { once: true, amount: 0.6 });
  const [active, setActive] = useState(0);
  const [touched, setTouched] = useState(false);
  const at = useMotionValue(0);

  useEffect(() => {
    const controls = animate(at, active, reduce ? { duration: 0 } : { duration: 0.95, ease: EASE_OUT });
    return () => controls.stop();
  }, [active, at, reduce]);

  // One pass over the sheet when it comes into view; the visitor's first choice ends it.
  useEffect(() => {
    if (!seen || touched || reduce || active >= steps.length - 1) return;
    const timer = window.setTimeout(() => setActive(active + 1), STOP_MS);
    return () => window.clearTimeout(timer);
  }, [seen, touched, reduce, active, steps.length]);

  const { hello, days, safety, result } = copy.screens;
  const sheet = (
    <div className="flex gap-(--g)">
      {[<HelloScreen key="hello" copy={hello} />, <DaysScreen key="days" copy={days} chapters={copy.chapters} />, <SafetyScreen key="safety" copy={safety} />, <ResultScreen key="result" copy={result} />].map((screen) => (
        <div key={screen.key} className="h-[calc(592px*var(--z))] w-(--w) shrink-0 overflow-hidden rounded-[calc(2.3rem*var(--z))]">
          <div className="h-[592px] w-[288px] origin-top-left scale-(--z) rtl:origin-top-right">{screen}</div>
        </div>
      ))}
    </div>
  );

  return (
    <HomeSection id={id} labelledBy={`${id}-title`} tone="tint" className="overflow-x-clip">
      <SectionHeader variant="editorial" id={`${id}-title`} eyebrow={label} titleA={title[0]} titleB={title[1]} />
      <div ref={stage} className="@container mt-12 [--g:20px] [--s:1] [--z:0.95] md:mt-16 lg:[--z:0.72] xl:[--z:0.92] rtl:[--s:-1] lg:[--g:calc((100cqw-4*var(--w))/3)]">
        <motion.div
          aria-hidden
          style={{ "--p": at } as never}
          className="relative w-max py-3 [--w:calc(288px*var(--z))] [--x:calc(var(--p)*(var(--w)+var(--g)))] [--y:calc(3*(var(--w)+var(--g))-var(--x))] max-lg:translate-x-[calc(var(--s)*((100cqw-var(--w))/2-var(--x)))] lg:[--g:calc((100cqw-4*var(--w))/3)]"
        >
          <div className="opacity-30 saturate-50">{sheet}</div>
          <div className="absolute inset-x-0 top-3 [clip-path:inset(0_var(--y)_0_var(--x)_round_calc(2.3rem*var(--z)))] rtl:[clip-path:inset(0_var(--x)_0_var(--y)_round_calc(2.3rem*var(--z)))]">{sheet}</div>
          {/* The glass: a frame with nothing in it. */}
          <div className="absolute start-0 top-3 h-[calc(592px*var(--z))] w-(--w) translate-x-[calc(var(--s)*var(--x))]">
            <span className="absolute -inset-2 rounded-[calc(2.3rem*var(--z)+0.5rem)] border-8 border-ink shadow-[0_36px_60px_-34px_rgb(17_76_97/0.55)]" />
            <span className="absolute inset-x-0 top-2 mx-auto h-[1.1rem] w-[4.25rem] rounded-full bg-ink" />
          </div>
        </motion.div>
      </div>
      <ol role="list" className="relative mt-8 grid list-none lg:mt-12 lg:grid-cols-4 lg:grid-rows-[auto_auto] lg:gap-x-8">
        {steps.map(([name, line], index) => {
          const on = index === active;
          return (
            <li key={name} className="relative border-t border-line-strong pb-3 pt-3 lg:row-span-2 lg:grid lg:grid-rows-subgrid lg:pt-6">
              {on ? <motion.span layoutId={`${id}-thread`} aria-hidden transition={{ duration: 0.8, ease: EASE_OUT }} className="absolute inset-x-0 -top-px h-0.5 bg-gold" /> : null}
              <h3 className={cn(DISPLAY_S, "text-[1.5rem] leading-[1.2] rtl:leading-[1.5]")}>
                <button
                  type="button"
                  aria-pressed={on}
                  onClick={() => {
                    setTouched(true);
                    setActive(index);
                  }}
                  className={cn("min-h-11 cursor-pointer text-balance text-start transition-colors duration-300", on ? "text-ink" : "text-teal-600 hover:text-ink", FOCUS)}
                >
                  {name}
                </button>
              </h3>
              <p className={cn("mt-1 max-w-[34ch] text-pretty pb-2 text-[1.0625rem] leading-[1.6] text-ink-soft", !on && "max-lg:hidden")}>{line}</p>
            </li>
          );
        })}
      </ol>
    </HomeSection>
  );
}

/* ─────────── Lumina: the month as a folded paper book, open at one page ─────────── */

const PAGES = 5;
const EDGE_ON = Math.PI / 2;
/** A folded page is seen from its near edge: `1` folds away from its start, `-1` towards its end. */
type Fold = { angle: number; side: 1 | -1 };

const foldsFor = (open: number, closed: number): Fold[] =>
  Array.from({ length: PAGES }, (_, page) => {
    const away = Math.abs(page - open) % 2 === 1 ? 1 : -1;
    return { angle: page === open ? 0 : closed, side: (page < open ? -away : away) as 1 | -1 };
  });

export function LuminaBook({ id, label, title, pages, copy }: { id: string; label: string; title: Titles; pages: Pairs; copy: LuminaPreviewCopy }) {
  const { direction, siteLanguage } = useLanguage();
  const goals = assistantsCopy[siteLanguage].lumina.goals;
  const rtl = direction === "rtl";
  const reduce = useReducedMotion();
  const [active, setActive] = useState(0);
  const stage = useRef<HTMLDivElement>(null);
  const sheets = useRef<(HTMLDivElement | null)[]>([]);
  const now = useRef<{ folds: Fold[]; shift: number } | null>(null);
  // The book is laid out from its first page to its last, in the reading direction.
  const open = rtl ? PAGES - 1 - active : active;

  const lay = useCallback((width: number, folds: Fold[], shift: number) => {
    let x = shift;
    folds.forEach(({ angle, side }, page) => {
      const element = sheets.current[page];
      if (!element) return;
      const depth = width * Math.sin(angle);
      element.style.transform = `translate3d(${x}px,0,${side === 1 ? 0 : -depth}px) rotateY(${side * angle}rad)`;
      (element.lastElementChild as HTMLElement).style.opacity = String(Math.sin(angle) * (side === 1 ? 0.5 : 0.28));
      x += width * Math.cos(angle);
    });
    now.current = { folds, shift };
  }, []);

  useLayoutEffect(() => {
    const element = stage.current;
    if (!element) return;
    let controls: { stop: () => void } | undefined;
    const settle = (moving: boolean) => {
      const room = element.clientWidth;
      const width = Math.min(640, room);
      element.style.setProperty("--page", `${width}px`);
      const slim = Math.min(0.5, Math.max(0.13, (room - width) / ((PAGES - 1) * width)));
      const folds = foldsFor(open, Math.acos(slim));
      const fits = width * (1 + slim * (PAGES - 1)) <= room + 1;
      const shift = fits ? (room - width * (1 + slim * (PAGES - 1))) / 2 : (room - width) / 2 - open * width * slim;
      const from = now.current;
      controls?.stop();
      if (!moving || !from || reduce) return lay(width, folds, shift);
      controls = animate(0, 1, {
        duration: 1,
        ease: EASE_OUT,
        onUpdate: (t) =>
          lay(
            width,
            folds.map((to, page) => {
              const before = from.folds[page];
              if (before.side === to.side || !before.angle || !to.angle) return { angle: before.angle + (to.angle - before.angle) * t, side: to.angle ? to.side : before.side };
              // It turns over while it is edge-on, when nobody can see which way it folds.
              return t < 0.5 ? { angle: before.angle + (EDGE_ON - before.angle) * t * 2, side: before.side } : { angle: EDGE_ON + (to.angle - EDGE_ON) * (t * 2 - 1), side: to.side };
            }),
            from.shift + (shift - from.shift) * t,
          ),
      });
    };
    settle(true);
    const resize = new ResizeObserver(() => element.style.getPropertyValue("--page") !== `${Math.min(640, element.clientWidth)}px` && settle(false));
    resize.observe(element);
    return () => {
      controls?.stop();
      resize.disconnect();
    };
  }, [open, lay, reduce]);

  const views = [<CheckinView key="checkin" copy={copy} />, <JournalView key="journal" copy={copy} />, <TrendView key="trend" copy={copy} />, <GoalsView key="goals" title={pages[3][0]} goals={goals} />, <ReportView key="report" copy={copy} />];

  return (
    <HomeSection id={id} labelledBy={`${id}-title`} tone="tint" className="overflow-x-clip">
      <SectionHeader variant="editorial" id={`${id}-title`} eyebrow={label} titleA={title[0]} titleB={title[1]} />
      <motion.div variants={fadeUp(0, 22)} initial="hidden" whileInView="show" viewport={REVEAL_VIEWPORT} className="mt-10 md:mt-14">
        <div ref={stage} dir="ltr" aria-hidden className="relative h-[34rem] [perspective:2400px] sm:h-[28.5rem]">
          {Array.from({ length: PAGES }, (_, slot) => {
            const page = rtl ? PAGES - 1 - slot : slot;
            return (
              <div
                key={slot}
                ref={(element) => {
                  sheets.current[slot] = element;
                }}
                onClick={() => setActive(page)}
                className={cn("absolute inset-y-0 start-0 w-(--page) origin-left overflow-hidden border border-line-strong bg-white", page !== active && "cursor-pointer")}
              >
                {/* Opened again, a page plays again. */}
                <div key={String(page === active)} dir={direction} className="h-full">
                  {views[page]}
                </div>
                <span className="pointer-events-none absolute inset-0 bg-teal-700" />
              </div>
            );
          })}
        </div>
      </motion.div>
      <ul role="list" className="mt-8 flex list-none flex-wrap gap-x-8 md:mt-10 lg:justify-between">
        {pages.map(([name], index) => (
          <li key={name}>
            <button type="button" aria-pressed={index === active} onClick={() => setActive(index)} className={cn(DISPLAY_S, "relative min-h-11 cursor-pointer py-2 text-[1.25rem] transition-colors duration-300", index === active ? "text-ink" : "text-teal-600 hover:text-ink", FOCUS)}>
              {name}
              {index === active ? <motion.span layoutId={`${id}-thread`} aria-hidden transition={{ duration: 0.6, ease: EASE_OUT }} className="absolute inset-x-0 bottom-0.5 h-0.5 bg-gold" /> : null}
            </button>
          </li>
        ))}
      </ul>
      <div className="mt-4 grid" aria-live="polite">
        {/* All the lines share one cell, so the page never changes height. */}
        {pages.map(([name, line], index) => (
          <p key={name} className={cn(BODY, "col-start-1 row-start-1 max-w-[62ch] text-pretty transition-opacity duration-500", index !== active && "invisible opacity-0")}>
            {line}
          </p>
        ))}
      </div>
    </HomeSection>
  );
}

/* ─────────── Clinicians: what the patient shares runs along a thread into the file ─────────── */

const ROWS = 4;
const STRANDS = [-2, -1, 0, 1, 2] as const;
/** Heights (or, on phones, places across) where a thread leaves a switch and where it reaches the file, in percent. */
const LEAVES = [12.5, 37.5, 62.5, 87.5] as const;
/** On phones the switches stand two by two. */
const LEAVES_PHONE = [28, 80, 42, 93] as const;
const REACHES = [28, 46, 64, 82] as const;

const strand = (row: number, offset: number, leaves: readonly number[] = LEAVES) => {
  const [from, to] = [leaves[row] + offset * 1.1, REACHES[row] + offset * 0.35];
  const sway = (row % 2 ? -1 : 1) * (5 + offset * 2.2);
  return `M 0 ${from} C 22 ${from + sway}, 34 ${from - sway}, 52 ${(from + to) / 2} S 82 ${to}, 100 ${to}`;
};
/** The same thread, falling from top to bottom. */
const upright = (path: string) => path.replace(/(-?[\d.]+) (-?[\d.]+)/g, "$2 $1");

function Threads({ shared, vertical, className }: { shared: readonly boolean[]; vertical?: boolean; className?: string }) {
  return (
    <div aria-hidden className={cn("relative rtl:-scale-x-100", className)}>
      {shared.map((on, row) => {
        // Cut, a thread keeps only the end the patient holds.
        const cut = on ? "-2%" : "80%";
        return (
          <motion.svg
            key={row}
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="absolute inset-0 size-full overflow-visible"
            initial={false}
            animate={{ clipPath: vertical ? `inset(0% 0% ${cut} 0%)` : `inset(0% ${cut} 0% 0%)`, opacity: on ? 1 : 0.5 }}
            transition={{ duration: 0.8, ease: EASE_OUT }}
          >
            {STRANDS.map((offset) => (
              <path
                key={offset}
                d={vertical ? upright(strand(row, offset, LEAVES_PHONE)) : strand(row, offset)}
                fill="none"
                vectorEffect="non-scaling-stroke"
                strokeWidth={offset ? 1 : 1.75}
                className={offset ? "stroke-teal-300" : "stroke-gold"}
              />
            ))}
          </motion.svg>
        );
      })}
    </div>
  );
}

const MOOD = smoothPath(monthSeries(400, 20, 40, 1.7));
/** One vertical bundle for the app's pages: the thread in use is gold, the others wait in pale teal. */
export function Strands({ path: [from, to], row, lit, className }: { path: readonly [from: number, to: number]; row: number; lit: boolean; className?: string }) {
  const sway = row % 2 ? -1 : 1;
  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" className={cn("absolute inset-0 size-full overflow-visible", className)}>
      {/* The middle strand last, so the gold lies over the teal. */}
      {[-2, -1, 1, 2, 0].map((offset) => (
        <path
          key={offset}
          d={`M ${from + offset * 0.8} 0 C ${from + offset * 0.8 + sway * 3} 34, ${to - sway * (4 + offset * 1.6)} 58, ${to + offset * 0.4} 100`}
          fill="none"
          vectorEffect="non-scaling-stroke"
          strokeWidth={offset ? 1 : 2.5}
          className={cn("transition-[stroke,opacity] duration-500", offset ? "stroke-teal-300" : lit ? "stroke-gold" : "stroke-teal-300", !lit && "opacity-45")}
        />
      ))}
    </svg>
  );
}

const NIGHTS = [7.2, 6.8, 5.1, 5, 4.8, 5.2, 4.9] as const;
const DOSES = [1, 1, 0, 1, 1, 1, 1] as const;

export function ClinicianFile({ label, copy }: { label: string; copy: PsyPreviewCopy }) {
  const { siteLanguage } = useLanguage();
  const words = assistantsCopy[siteLanguage].psy.share;
  const [shared, setShared] = useState<readonly boolean[]>([true, true, false, true]);
  const { patient } = copy;

  const pictures: ReactNode[] = [
    <svg key="mood" viewBox="0 0 400 60" preserveAspectRatio="none" className="h-14 w-full" style={{ direction: "ltr" }}>
      <rect y="18" width="400" height="24" className="fill-teal-100" />
      <path d={MOOD} fill="none" strokeWidth="2.5" strokeLinecap="round" vectorEffect="non-scaling-stroke" className="stroke-teal-600" />
    </svg>,
    <span key="sleep" dir="ltr" className="flex h-14 items-end gap-2">
      {NIGHTS.map((hours, night) => (
        <span key={night} className={cn("w-full max-w-8 rounded-sm", hours < 6 ? "bg-gold" : "bg-teal-300")} style={{ height: `${(hours / 8) * 100}%` }} />
      ))}
    </span>,
    <span key="medication" dir="ltr" className="flex items-center gap-2">
      {DOSES.map((taken, day) => (
        <span key={day} className={cn("size-5 rounded-full border-2", taken ? "border-teal-500 bg-teal-500" : "border-line-strong")} />
      ))}
    </span>,
    <span key="orientation" className="text-[0.9375rem] text-ink">
      {words.orientation}
    </span>,
  ];

  return (
    <HomeSection id="share" labelledBy="share-title" tone="tint">
      <SectionHeader variant="editorial" id="share-title" eyebrow={label} titleA={words.title[0]} titleB={words.title[1]} intro={words.intro} />
      <motion.div variants={fadeUp(0, 22)} initial="hidden" whileInView="show" viewport={REVEAL_VIEWPORT} className="mt-10 grid md:mt-14 lg:h-[35rem] lg:grid-cols-[14rem_minmax(0,1fr)_minmax(0,32rem)] xl:grid-cols-[17rem_minmax(0,1fr)_minmax(0,40rem)]">
        <ul role="list" className="grid list-none grid-cols-2 gap-x-6 max-[24rem]:grid-cols-1 lg:grid-cols-1 lg:grid-rows-4">
          {words.items.map((item, row) => (
            <li key={item} className="flex items-center">
              <button
                type="button"
                role="switch"
                aria-checked={shared[row]}
                onClick={() => setShared(shared.map((on, index) => (index === row ? !on : on)))}
                className={cn("group flex min-h-14 w-full cursor-pointer items-center justify-between gap-3 text-start", FOCUS)}
              >
                <span className={cn(DISPLAY_M, "text-[clamp(1.25rem,1.2vw+0.8rem,1.75rem)] leading-[1.15] text-ink transition-colors duration-300 group-aria-[checked=false]:text-teal-600 rtl:leading-[1.4]")}>{item}</span>
                <span aria-hidden className="relative h-7 w-12 shrink-0 rounded-full bg-ink transition-colors duration-300 group-aria-[checked=false]:bg-line-strong">
                  <span className="absolute start-1 top-1 size-5 rounded-full bg-white transition-transform duration-300 ease-out-soft group-aria-checked:translate-x-5 rtl:group-aria-checked:-translate-x-5" />
                </span>
              </button>
            </li>
          ))}
        </ul>
        <Threads shared={shared} className="hidden size-full lg:block" />
        <Threads shared={shared} vertical className="my-2 h-20 w-full lg:hidden" />
        <div aria-hidden>
          <BrowserFrame title="SynQ" className="flex h-full flex-col rounded-[1.25rem] shadow-[0_36px_60px_-40px_rgb(17_76_97/0.5)]">
            <div className="flex items-center gap-3 border-b border-line px-5 py-3">
              <Avatar name={patient.name} />
              <span className="text-[1rem] text-ink">{patient.name}</span>
              <bdi dir="ltr" className="text-[0.8125rem] text-ink-muted">
                {patient.code}
              </bdi>
            </div>
            <ul className="grid flex-1 grid-rows-4">
              {pictures.slice(0, ROWS).map((picture, row) => (
                <li key={row} className="grid min-h-[5.5rem] grid-cols-[6.5rem_minmax(0,1fr)] items-center gap-4 border-b border-line px-5 sm:grid-cols-[9rem_minmax(0,1fr)]">
                  <span className="text-[0.875rem] leading-5 text-ink-soft">{words.items[row]}</span>
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.span key={String(shared[row])} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.35, delay: shared[row] ? 0.3 : 0 }} className="block min-w-0">
                      {shared[row] ? picture : <span className="block border-t border-dashed border-line-strong pt-2 text-[0.875rem] text-ink-muted">{words.off}</span>}
                    </motion.span>
                  </AnimatePresence>
                </li>
              ))}
            </ul>
            <p className="flex items-center gap-2.5 bg-gold-50 px-5 py-3.5 text-[0.875rem] leading-5 text-ink">
              <ShieldCheck className="size-4 shrink-0 text-gold-700" strokeWidth={1.75} />
              {patient.alert}
            </p>
          </BrowserFrame>
        </div>
      </motion.div>
      <p className={cn(BODY, "mt-6 max-w-[62ch] text-pretty")}>{words.alerts}</p>
    </HomeSection>
  );
}
