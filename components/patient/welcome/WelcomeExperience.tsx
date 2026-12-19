"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, HeartPulse, NotebookPen, ShieldCheck, Target, Volume2, VolumeX } from "lucide-react";
import { homeSerif } from "@/components/home/fonts";
import { BODY, DISPLAY_PAGE, SERIF } from "@/components/home/typography";
import { Veil } from "@/components/home/Veil";
import { BrandLogo } from "@/components/shared/BrandLogo";
import { LanguageSwitcher } from "@/components/shared/LanguageSwitcher";
import { PatientLoading, SURFACE, usePatientSurface } from "@/components/patient/shell/PatientShell";
import { HelpNow } from "@/components/help/HelpNow";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/contexts/LanguageContext";
import { usePatient } from "@/hooks/patient/usePatient";
import { useCalmTrack } from "@/hooks/useCalmTrack";
import { usePatientCopy } from "@/hooks/usePatientCopy";
import { profileApi } from "@/lib/api/patient";
import { ROUTES } from "@/lib/config/routes";
import { fill } from "@/lib/i18n/patient";
import { hasSeenWelcome, markWelcomeSeen } from "@/lib/patient/onboarding";
import { canSpeak, speakWelcome, type SpeakHandle } from "@/lib/patient/voice";
import { EASE_OUT } from "@/lib/motion";
import { cn } from "@/lib/utils";

/** One icon per pillar of the daily space, in the copy's order: check-in, journal, goals. */
const PILLAR_ICONS = [HeartPulse, NotebookPen, Target];

type Phase = "intro" | "playing" | "done";

/** How long a caption stays before the next one, from its length (reading/speaking pace). */
const holdFor = (text: string, arabic: boolean) => Math.max(1800, text.length * (arabic ? 78 : 64));
const REDIRECT_MS = 3200;
/** The intro block takes this long to leave (0.5s): the captions start once it has gone, so the two never overlap. */
const CAPTIONS_START_MS = 700;

/**
 * The first thing a new patient sees after signing up: the door to their space, a spoken welcome (with
 * captions, and a silent path) and a hand-off to the first check-in. No navigation, no dashboard
 * chrome — only a language switch and "skip".
 */
export function WelcomeExperience() {
  usePatientSurface();
  const copy = usePatientCopy();
  const w = copy.welcome;
  const router = useRouter();
  const reduce = useReducedMotion();
  const calm = useCalmTrack();
  const { language } = useLanguage();
  const { profile, name, refreshProfile } = usePatient();
  const [phase, setPhase] = useState<Phase>("intro");
  const [visible, setVisible] = useState(0);
  const [withSound, setWithSound] = useState(true);
  const voice = useRef<SpeakHandle | null>(null);
  const timers = useRef<number[]>([]);

  // Where this welcome leads is decided once, when it opens (see `next` below).
  const [firstTime] = useState(() => !profile.hasCompletedOnboarding);
  // A replay (`?force=1`) by an onboarded patient ends on the dashboard, so the closing "first check-in" line is dropped.
  const lines = (firstTime ? w.lines : w.lines.slice(0, -1)).map((line) => fill(line, { name }));
  const soundPossible = canSpeak();

  const clear = useCallback(() => {
    timers.current.forEach((timer) => window.clearTimeout(timer));
    timers.current = [];
  }, []);

  const stopVoice = useCallback(() => {
    voice.current?.cancel();
    voice.current = null;
  }, []);

  // Where this welcome leads is decided once, when it opens: completing the onboarding refreshes the profile,
  // and that must neither re-arm the hand-off nor turn the first check-in into the dashboard.
  const next = firstTime ? ROUTES.checkIn : ROUTES.dashboard;
  const leaving = useRef(false);

  const go = useCallback(() => {
    if (leaving.current) return;
    leaving.current = true;
    clear();
    stopVoice();
    markWelcomeSeen(profile.id);
    // The welcome is the whole onboarding now: finish it, then start with the first check-in.
    if (firstTime) void profileApi.completeOnboarding().then(refreshProfile).catch(() => undefined);
    router.replace(next);
  }, [clear, stopVoice, profile.id, firstTime, next, refreshProfile, router]);

  // The welcome plays once. Anyone who has already been through it goes straight to the dashboard
  // (`/welcome?force=1` replays it, for demos and QA). Decided at mount, so finishing it cannot re-trigger this.
  const [seen] = useState(
    () => (profile.hasCompletedOnboarding || hasSeenWelcome(profile.id)) && !new URLSearchParams(window.location.search).has("force"),
  );
  useEffect(() => {
    if (seen) router.replace(ROUTES.dashboard);
  }, [seen, router]);

  // The next screen's code loads while the welcome plays, so the hand-off is instant.
  useEffect(() => {
    router.prefetch(next);
  }, [router, next]);

  useEffect(() => () => {
    clear();
    voice.current?.cancel();
  }, [clear]);

  const play = useCallback(
    (sound: boolean) => {
      clear();
      stopVoice();
      setWithSound(sound);
      setPhase("playing");
      setVisible(0);

      // Captions follow the speech pace whether or not it is audible.
      let at = CAPTIONS_START_MS;
      lines.forEach((line, index) => {
        timers.current.push(window.setTimeout(() => setVisible(index + 1), at));
        at += holdFor(line, language === "ar");
      });
      let captionsDone = false;
      let speechDone = !sound;
      const finish = () => captionsDone && speechDone && setPhase("done");
      timers.current.push(window.setTimeout(() => { captionsDone = true; finish(); }, at));

      if (sound) {
        void speakWelcome(fill(w.voiceText, { name }), language, {
          onEnd: () => { speechDone = true; finish(); },
          onError: () => { speechDone = true; finish(); },
        }).then((handle) => {
          voice.current = handle;
          if (!handle) { speechDone = true; finish(); }
        });
      }
    },
    // The captions/voice text depend on the language and name at the moment of pressing play.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [language, name, clear, stopVoice, w],
  );

  // Once the welcome is finished, hand over to the first check-in.
  useEffect(() => {
    if (phase !== "done") return;
    const timer = window.setTimeout(go, REDIRECT_MS);
    return () => window.clearTimeout(timer);
  }, [phase, go]);

  if (seen) return <PatientLoading />;

  return (
    <div {...SURFACE} className={cn(homeSerif.variable, "lm-canvas relative flex min-h-dvh flex-col overflow-hidden")}>
      <header className="relative z-10 flex items-center justify-between gap-2 px-4 py-4 sm:px-8">
        <BrandLogo size="sm" href={null} />
        <div className="flex items-center gap-1 sm:gap-3">
          <HelpNow label="short" />
          {phase === "intro" && <LanguageSwitcher />}
          <Button variant="ghost" size="sm" onClick={go}>{w.skip}</Button>
        </div>
      </header>

      {/* One centred column on every screen: the door at the top, the words beneath it.
          Top-aligned rather than vertically centred, so nothing jumps when the intro gives way to the captions. */}
      <main className="relative z-10 mx-auto flex w-full max-w-3xl flex-1 flex-col items-center px-5 pb-10 pt-0 text-center sm:px-8 lg:pb-14">
        {/* The door to their space: ajar at first, wider with each line, open at the end. */}
        <Veil form="door" still={calm} level={phase === "done" ? 1 : 0.3 + 0.5 * (visible / Math.max(1, lines.length))} className="h-[min(15rem,30vh)] w-screen [mask-image:linear-gradient(#000_55%,transparent)] sm:h-[min(20rem,36vh)]" />

        <div className="mt-4 flex w-full min-w-0 flex-col items-center">
          <AnimatePresence mode="wait">
            {phase === "intro" ? (
              <motion.div key="intro" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.5, ease: EASE_OUT }} className="flex w-full flex-col items-center">
                <h1 className={cn(DISPLAY_PAGE, "max-w-[18ch] text-ink")}>
                  {w.tap}
                </h1>
                <p className={cn(BODY, "mt-4 max-w-xl")}>{w.intro}</p>

                {/* Phones: three compact chips (titles only). From sm: three centred columns with a short line each. */}
                <ul className="mt-6 flex w-full max-w-2xl flex-wrap justify-center gap-2 sm:mt-8 sm:grid sm:grid-cols-3 sm:gap-x-8 sm:gap-y-3">
                  {w.pillars.map((pillar, index) => {
                    const Icon = PILLAR_ICONS[index] ?? HeartPulse;
                    return (
                      <li
                        key={pillar.title}
                        className="inline-flex items-center gap-2 rounded-full py-1.5 pe-3.5 ps-1.5 ring-1 ring-line max-sm:bg-white sm:flex sm:flex-col sm:items-center sm:gap-2.5 sm:rounded-none sm:bg-transparent sm:p-0 sm:text-center sm:ring-0"
                      >
                        <span aria-hidden className="flex size-7 shrink-0 items-center justify-center text-teal-600">
                          <Icon className="size-4 sm:size-6" strokeWidth={1.5} />
                        </span>
                        <span className="min-w-0">
                          <span className="block text-[0.9375rem]  text-ink">{pillar.title}</span>
                          <span className="mt-0.5 block text-[0.875rem] leading-6 text-ink-soft max-sm:hidden">{pillar.body}</span>
                        </span>
                      </li>
                    );
                  })}
                </ul>

                <div className="mt-8 flex w-full flex-col justify-center gap-3 sm:w-auto sm:flex-row">
                  {soundPossible && (
                    <Button variant="hero" size="lg" onClick={() => play(true)} className="w-full sm:w-auto">
                      <Volume2 aria-hidden />{w.withSound}
                    </Button>
                  )}
                  <Button variant={soundPossible ? "outline" : "hero"} size="lg" onClick={() => play(false)} className="w-full sm:w-auto">{w.noSound}</Button>
                </div>
                <p className="mt-5 inline-flex items-center gap-2 text-[0.8125rem] text-ink-soft">
                  <ShieldCheck className="size-4 shrink-0 text-teal-700" aria-hidden />
                  {w.safe}
                </p>
              </motion.div>
            ) : (
              <motion.div key="play" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex w-full flex-col items-center gap-8">
                {/* Room for all three lines up front: the buttons stay put while the captions arrive. */}
                <div aria-live="polite" className="flex min-h-[17rem] w-full max-w-2xl flex-col items-center space-y-4 sm:min-h-[15rem]">
                  {lines.slice(0, visible).map((line, index) => (
                    <motion.p
                      key={line}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: index === visible - 1 || phase === "done" ? 1 : 0.7, y: 0 }}
                      transition={{ duration: 0.7, ease: EASE_OUT }}
                      className={index === 0 ? cn(SERIF, "text-[clamp(1.875rem,1.8vw+1.3rem,2.75rem)] font-light leading-[1.1] text-ink ") : cn(BODY, "max-w-xl")}
                      dir="auto"
                    >
                      {line}
                    </motion.p>
                  ))}
                </div>

                <div className="flex w-full flex-col items-center gap-3 sm:w-auto">
                  <Button variant="hero" size="lg" onClick={go} className="relative w-full overflow-hidden sm:w-auto">
                    {phase === "done" && !reduce && (
                      <motion.span aria-hidden className="absolute inset-y-0 start-0 bg-white/25" initial={{ width: 0 }} animate={{ width: "100%" }} transition={{ duration: REDIRECT_MS / 1000, ease: "linear" }} />
                    )}
                    <span className="relative inline-flex items-center gap-2">{firstTime ? w.continue : w.continueHome}<ArrowRight className="rtl:-scale-x-100" aria-hidden /></span>
                  </Button>
                  <div className="flex items-center gap-1">
                    {withSound && soundPossible && phase === "playing" && (
                      <Button variant="ghost" size="sm" onClick={() => { stopVoice(); setWithSound(false); }}>
                        <VolumeX aria-hidden />{w.mute}
                      </Button>
                    )}
                    {phase === "done" && soundPossible && (
                      <Button variant="ghost" size="sm" onClick={() => play(true)}><Volume2 aria-hidden />{w.replay}</Button>
                    )}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
