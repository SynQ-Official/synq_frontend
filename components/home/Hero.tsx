"use client";

import { useLanguage } from "@/contexts/LanguageContext";
import { ROUTES } from "@/lib/config/routes";
import { EASE_OUT, SPRING_SOFT } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { LayoutGroup, motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { LocaleLink as Link } from "@/components/shared/LocaleLink";
import { useEffect, useRef, useState } from "react";
import { Grain } from "./Atmosphere";
import dynamic from "next/dynamic";
import { ACCENT_LIGHT, BODY, DISPLAY_S, LABEL, SERIF } from "./typography";

/** three.js is the heaviest part of the page and sits behind the headline: it loads after first paint. */
const GLSLHills = dynamic(() => import("./GLSLHills").then((m) => m.GLSLHills), { ssr: false });

/** 1 → 0 between two points of the scroll. */
const fadeOut = (value: number, from: number, to: number) => 1 - Math.min(1, Math.max(0, (value - from) / (to - from)));

/** "deserves better care" → plain lead + the last two words as the accent. */
function splitAccent(text: string, accentWords = 2) {
    const words = text.split(" ");
    const cut = Math.max(0, words.length - accentWords);
    return { lead: words.slice(0, cut).join(" "), accent: words.slice(cut).join(" ") };
}

type Audience = { title: string; line: string; href: string };

/** The three doors on one line: a white surface glides to whichever is hovered or focused. Stacked rows on phones. */
function AudienceChooser({ items }: { items: readonly Audience[] }) {
    const reduce = useReducedMotion();
    const [hot, setHot] = useState<number | null>(null);
    return (
        <LayoutGroup id="hero-audiences">
            <ul
                onPointerLeave={() => setHot(null)}
                className="grid grid-cols-1 rounded-[1.75rem] border border-white/80 bg-white/60 p-1.5 shadow-[0_24px_48px_-28px_rgb(17_76_97/0.5)] backdrop-blur-xl md:grid-cols-3"
            >
                {items.map(({ title, line, href }, index) => {
                    const active = hot === index;
                    return (
                        <li key={title} className="relative min-w-0 border-line-strong/60 max-md:[&+li]:border-t md:[&+li]:border-s">
                            <Link
                                href={href}
                                onPointerEnter={() => setHot(index)}
                                onFocus={() => setHot(index)}
                                className="group relative flex min-h-14 items-center gap-4 rounded-[1.375rem] px-4 py-2.5 text-start text-ink outline-none transition-transform duration-200 ease-out-soft focus-visible:ring-2 focus-visible:ring-teal-500 active:scale-[0.985] md:px-6 md:py-5"
                            >
                                {active && (
                                    <motion.span
                                        layoutId="hero-audience-surface"
                                        transition={reduce ? { duration: 0 } : SPRING_SOFT}
                                        aria-hidden
                                        className="absolute inset-0 rounded-[inherit] bg-white shadow-[0_14px_28px_-16px_rgb(17_76_97/0.5)]"
                                    />
                                )}
                                <span className="relative min-w-0 flex-1">
                                    <span className={cn(DISPLAY_S, "block")}>{title}</span>
                                    <span className="mt-0.5 block text-pretty text-[0.875rem] leading-snug text-ink-soft md:mt-1.5">{line}</span>
                                </span>
                                <span
                                    aria-hidden
                                    className={cn(
                                        "relative flex size-10 shrink-0 items-center justify-center rounded-full border transition-colors duration-300 ease-out motion-reduce:transition-none",
                                        active ? "border-ink bg-ink text-white" : "border-line-strong bg-white/50 text-teal-700",
                                    )}
                                >
                                    <ArrowRight className="size-4 transition-transform duration-300 ease-out-soft group-hover:translate-x-0.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5" />
                                </span>
                            </Link>
                        </li>
                    );
                })}
            </ul>
        </LayoutGroup>
    );
}

export const Hero = () => {
    const { dictionary } = useLanguage();
    const copy = dictionary.homeLanding.hero;
    const reduce = useReducedMotion();
    const { lead, accent } = splitAccent(copy.titleB);

    // The WebGL hills compile their shaders on the main thread: they wait until the entrance has finished,
    // so it never stutters.
    const [hillsReady, setHillsReady] = useState(false);
    useEffect(() => {
        const timer = window.setTimeout(() => setHillsReady(true), 1400);
        return () => window.clearTimeout(timer);
    }, []);

    const heroRef = useRef<HTMLElement>(null);
    // Counted from the moment the hero's end is on screen: on short phones it is taller than the screen, and the doors
    // must be read before they fade.
    const { scrollYProgress } = useScroll({ target: heroRef, offset: ["end end", "end start"] });

    // Leaving the hero: words lift away, the camera glides over the hills, then the hills fade.
    const flight = useTransform(scrollYProgress, [0, 1], [0, 1]);
    const copyY = useTransform(scrollYProgress, [0, 0.6], [0, reduce ? 0 : -90]);
    const copyOpacity = useTransform(() => (reduce ? 1 : fadeOut(scrollYProgress.get(), 0.1, 0.6)));
    // Once faded, the doors must not stay clickable or focusable.
    const copyVisibility = useTransform(copyOpacity, (value) => (value < 0.02 ? "hidden" : "visible"));
    const landOpacity = useTransform(() => (reduce ? 1 : fadeOut(scrollYProgress.get(), 0.4, 0.95)));

    return (
        <section ref={heroRef} id="home" className="relative bg-canvas">
            <div className="relative isolate flex min-h-[100svh] flex-col overflow-hidden bg-canvas">
                <Grain tone="light" />
                {/* The WebGL hills, under the words. */}
                <motion.div style={{ opacity: landOpacity }} aria-hidden className="pointer-events-none absolute inset-0 -z-10">
                    <div className="absolute inset-x-0 bottom-0 h-[46%] bg-[linear-gradient(180deg,transparent,rgb(248_251_250/0.92)_52%,var(--color-canvas))]" />
                    <motion.div
                        initial={{ opacity: 0, y: 40 }}
                        animate={hillsReady ? { opacity: 1, y: 0 } : undefined}
                        transition={{ duration: 2, ease: EASE_OUT }}
                        className="absolute inset-x-0 -top-[20svh] bottom-[20svh] md:inset-y-0 [mask-image:linear-gradient(to_bottom,transparent_18%,black_42%,black_84%,transparent)]"
                    >
                        {hillsReady && <GLSLHills progress={flight} cameraZ={112} maxPixelRatio={1.25} />}
                    </motion.div>
                </motion.div>

                <motion.div
                    style={{ y: copyY, opacity: copyOpacity, visibility: copyVisibility }}
                    className="page-container flex flex-1 flex-col pb-5 pt-28 sm:pt-32 md:pb-10 md:pt-[max(8rem,17svh)]"
                >
                    {/* The headline is the LCP element: server HTML, CSS entrance, never waits for hydration. */}
                    <h1 className={cn(SERIF, "text-[clamp(2.75rem,7.4vw,8rem)] font-light leading-[0.98] tracking-[-0.045em] text-ink rtl:text-[clamp(2.5rem,5.8vw,6rem)] rtl:font-medium rtl:leading-[1.25] rtl:tracking-normal")}>
                        <span className="hero-enter block">{copy.titleA}</span>{" "}
                        <span className="hero-enter block [animation-delay:90ms]">
                            {lead ? `${lead} ` : null}
                            <span className={ACCENT_LIGHT}>{accent}</span>
                        </span>
                    </h1>

                    <p className={cn(BODY, "hero-enter mt-5 max-w-[42ch] text-pretty text-ink [animation-delay:180ms] md:mt-8")}>{copy.subtitle}</p>

                    <div className="hero-enter mt-auto pt-8 [animation-delay:270ms]">
                        <p className={cn(LABEL, "mb-3 text-ink max-md:sr-only")}>{copy.choose}</p>
                        <AudienceChooser
                            items={[
                                { ...copy.audiences.parents, href: ROUTES.familyRegister },
                                { ...copy.audiences.adults, href: ROUTES.mira },
                                { ...copy.audiences.clinicians, href: ROUTES.psy },
                            ]}
                        />
                    </div>
                </motion.div>
            </div>
        </section>
    );
};
