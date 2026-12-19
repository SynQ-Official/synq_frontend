"use client";

import { useLanguage } from "@/contexts/LanguageContext";
import { CONDITION_PATHS } from "@/lib/config/conditions";
import { ROUTES } from "@/lib/config/routes";
import { homeSpacesCopy } from "@/lib/i18n/homeSpaces";
import { homeStoryCopy } from "@/lib/i18n/homeStory";
import { EASE_OUT } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { motion, useInView, useMotionValue, useReducedMotion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { HomeSection } from "./HomeSection";
import { MoreLink, PrimaryLink } from "./Links";
import { ACCENT_DARK, BODY, DISPLAY_L } from "./typography";

/** The web encodes in `public/media/web` (shipped with the app), in the order of `copy.films`. */
const FILMS = ["/media/web/SynQ_Patient_2K.web.mp4", "/media/web/SynQ_Parent_2K.web.mp4", "/media/web/SynQ_Clinician_2K.web.mp4"] as const;

/** The footer links to these: each opens the section on its own film. */
const ANCHORS = ["adults", "parents", "clinicians"] as const;

/** Only the active film plays; the others rest on their first frame and restart from the top when chosen. */
function Film({ src, label, active, playing, progress }: { src: string; label: string; active: boolean; playing: boolean; progress: MotionValue<number> }) {
  const ref = useRef<HTMLVideoElement>(null);
  const wasActive = useRef(active);
  const hasEnded = useRef(false);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    if (active && !wasActive.current) {
      video.currentTime = 0;
      hasEnded.current = false;
    }
    wasActive.current = active;
  }, [active]);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    // Autoplay can be refused (low-power mode, data saver): the first frame simply stays.
    if (playing && !hasEnded.current) video.play().catch(() => {});
    else video.pause();
  }, [playing]);

  return (
    <video
      ref={ref}
      // #t=0.1 asks for a frame to rest on without downloading the whole film.
      src={`${src}#t=0.1`}
      aria-label={label}
      muted
      playsInline
      loop={false}
      preload={playing ? "auto" : "metadata"}
      onTimeUpdate={({ currentTarget }) => {
        if (active && currentTarget.duration) progress.set(currentTarget.currentTime / currentTarget.duration);
      }}
      onEnded={(event) => {
        hasEnded.current = true;
        event.currentTarget.pause();
      }}
      aria-hidden={!active}
      className={cn("absolute inset-0 size-full object-cover transition-opacity duration-700 ease-out motion-reduce:transition-none", active ? "opacity-100" : "opacity-0")}
    />
  );
}

/** The three versions of a text share one place, so changing film never moves the page. Hidden ones leave the reading order. */
function Swap({ active, items, className }: { active: number; items: readonly ReactNode[]; className?: string }) {
  return (
    <span className={cn("grid", className)}>
      {items.map((item, index) => (
        <span key={index} className={cn("col-start-1 row-start-1 transition-[opacity,visibility,transform] duration-500 ease-out-soft motion-reduce:transition-none", active === index ? "visible opacity-100 delay-150" : "invisible translate-y-3 opacity-0")}>
          {item}
        </span>
      ))}
    </span>
  );
}

/** The three films in one large frame, like a screening room: the light goes down around them and the frame opens as it arrives. */
export const FilmsSection = () => {
  const { siteLanguage: language } = useLanguage();
  const copy = homeStoryCopy[language].what;
  const { adults, parents, clinicians } = homeSpacesCopy[language];
  // One space per film, in film order: an adult, a parent, a clinician.
  const spaces = [
    { ...adults, href: ROUTES.mira, moreHref: CONDITION_PATHS[0] },
    { ...parents, href: ROUTES.familyRegister, moreHref: CONDITION_PATHS[0], more: adults.more },
    { ...clinicians, href: ROUTES.clinicAccess, moreHref: ROUTES.psy },
  ] as const;
  const reduce = useReducedMotion();
  const [active, setActive] = useState(0);
  // With reduced motion nothing moves until the visitor picks a film.
  const [started, setStarted] = useState(false);
  const progress = useMotionValue(0);
  const stage = useRef<HTMLDivElement>(null);
  const onScreen = useInView(stage, { amount: 0.35 });
  const { scrollYProgress } = useScroll({ target: stage, offset: ["start 100%", "start 35%"] });
  const scale = useTransform(() => (reduce ? 1 : 0.8 + scrollYProgress.get() * 0.2));

  const choose = (index: number) => {
    progress.set(0);
    setActive(index);
    setStarted(true);
  };

  useEffect(() => {
    const open = () => {
      const index = ANCHORS.findIndex((id) => `#${id}` === window.location.hash);
      if (index >= 0) setActive(index);
    };
    open();
    window.addEventListener("hashchange", open);
    return () => window.removeEventListener("hashchange", open);
  }, []);

  return (
    <HomeSection id="spaces" labelledBy="spaces-title" tone="deep" className="overflow-hidden bg-[radial-gradient(70%_50%_at_50%_58%,rgb(91_144_145/0.55),transparent_75%),linear-gradient(180deg,var(--color-teal-950),var(--color-teal-900))]">
      {ANCHORS.map((id) => (
        <span key={id} id={id} aria-hidden className="absolute top-0" />
      ))}

      <h2 id="spaces-title" className={cn(DISPLAY_L, "text-balance text-center text-white rtl:leading-[1.3]")}>
        <Swap
          active={active}
          items={spaces.map(({ titleA, titleB }) => (
            <>
              {titleA} <span className={ACCENT_DARK}>{titleB}</span>
            </>
          ))}
        />
      </h2>

      {/* The stage breaks out of the page column, up to the screen's edges; it stays shorter than the screen so the film stays whole. */}
      <div className="ms-[calc((100%-var(--stage))/2)] mt-10 flex w-[var(--stage)] flex-col items-center gap-6 [--stage:min(100vw_-_1rem,86svh_*_16/9)] md:mt-12 md:gap-8 md:[--stage:min(100vw_-_4rem,86svh_*_16/9)]">
        <div role="group" aria-label={copy.filmsLabel} className="grid w-full max-w-2xl grid-cols-3 gap-1 rounded-full border border-white/15 bg-white/[0.07] p-1">
          {copy.films.map(({ title }, index) => {
            const current = active === index;
            return (
              <button
                key={title}
                type="button"
                aria-pressed={current}
                onClick={() => choose(index)}
                className={cn(
                  "relative isolate flex min-h-12 min-w-0 items-center justify-center overflow-hidden rounded-full px-2 text-center text-[0.8125rem] leading-tight transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-300 sm:px-4 sm:text-[0.9375rem]",
                  current ? "text-ink" : "text-teal-100 hover:bg-white/10 hover:text-white",
                )}
              >
                {current ? (
                  <motion.span layoutId="film-tab" aria-hidden transition={reduce ? { duration: 0 } : { duration: 0.45, ease: EASE_OUT }} className="absolute inset-0 -z-10 overflow-hidden rounded-full bg-white">
                    {/* The tab fills as its film plays. */}
                    <motion.span style={{ scaleX: progress }} className="absolute inset-0 origin-left bg-gold-300 rtl:origin-right" />
                  </motion.span>
                ) : null}
                {title}
              </button>
            );
          })}
        </div>

        <motion.div
          ref={stage}
          style={{ scale }}
          className="relative isolate aspect-video w-full overflow-hidden rounded-2xl bg-canvas shadow-[0_0_0_1px_rgb(230_213_170/0.45),0_60px_120px_-40px_rgb(0_0_0/0.6)] md:rounded-[2rem]"
        >
          {FILMS.map((src, index) => (
            <Film key={src} src={src} label={copy.films[index].title} active={active === index} playing={active === index && onScreen && (!reduce || started)} progress={progress} />
          ))}
        </motion.div>

        <p aria-live="polite" className={cn(BODY, "max-w-xl px-4 text-center text-white")}>
          <Swap active={active} items={copy.films.map(({ line }) => line)} />
        </p>

        <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3">
          <PrimaryLink href={spaces[active].href} tone="light">
            {spaces[active].cta}
          </PrimaryLink>
          <MoreLink href={spaces[active].moreHref} tone="dark">
            {spaces[active].more}
          </MoreLink>
        </div>
      </div>
    </HomeSection>
  );
};
