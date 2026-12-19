"use client";

import { HomeSection } from "@/components/home/HomeSection";
import { SectionHeader } from "@/components/home/SectionHeader";
import { DISPLAY_M } from "@/components/home/typography";
import { useLanguage } from "@/contexts/LanguageContext";
import { assistantsCopy } from "@/lib/i18n/assistants";
import { EASE_OUT, REVEAL_VIEWPORT, fadeUp } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { motion, useReducedMotion } from "framer-motion";
import { getImageProps } from "next/image";
import { useState } from "react";
import { Strands } from "./Screens";

/**
 * Captures of the clinician app itself (synq_psy), running on example data, in the order of `workspace.items`.
 * shortcut: the app speaks English and French only, so Arabic pages show the English captures; add "ar" when it does.
 */
const SHOTS = ["today", "file", "alerts", "report"] as const;
/** Where each name's thread leaves and where it reaches the screen, in percent across. */
const LEAVES = [3, 28, 53, 78] as const;
const LEAVES_PHONE = [4, 56, 12, 64] as const;
const REACHES = [14, 38, 62, 86] as const;

function Shot({ name, language }: { name: (typeof SHOTS)[number]; language: "en" | "fr" }) {
  const src = `/assets/clinician/${name}-${language}`;
  const wide = getImageProps({ src: `${src}.webp`, alt: "", width: 2400, height: 1500, sizes: "(min-width: 1440px) 1300px, 94vw" }).props;
  const phone = getImageProps({ src: `${src}-phone.webp`, alt: "", width: 1170, height: 1890, sizes: "94vw" }).props;
  return (
    <picture>
      <source media="(min-width: 768px)" srcSet={wide.srcSet} sizes={wide.sizes} />
      <img {...phone} alt="" className="size-full object-cover object-top" />
    </picture>
  );
}

/** The real app: four threads run down to its screen, and the one you pull opens its page from where it arrives. */
export function ClinicianWorkspace({ label }: { label: string }) {
  const { siteLanguage, direction } = useLanguage();
  const copy = assistantsCopy[siteLanguage].psy.workspace;
  const reduce = useReducedMotion();
  const [[active, previous], setPages] = useState<readonly [number, number]>([0, 0]);

  return (
    <HomeSection id="workspace" labelledBy="workspace-title" tone="base">
      <SectionHeader variant="editorial" id="workspace-title" eyebrow={label} titleA={copy.title[0]} titleB={copy.title[1]} />
      <motion.div variants={fadeUp(0, 22)} initial="hidden" whileInView="show" viewport={REVEAL_VIEWPORT} className="mt-10 md:mt-12">
        <ul role="list" className="grid list-none grid-cols-2 gap-x-6 gap-y-1 md:grid-cols-4">
          {copy.items.map(([name, line], page) => (
            <li key={name}>
              <button
                type="button"
                aria-pressed={page === active}
                onClick={() => page !== active && setPages([page, active])}
                className="group block min-h-12 w-full cursor-pointer rounded-md py-1.5 text-start focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal-500"
              >
                <span className={cn(DISPLAY_M, "block text-[clamp(1.25rem,1.2vw+0.8rem,1.75rem)] leading-[1.15] text-teal-600 transition-colors duration-300 group-hover:text-ink group-aria-pressed:text-ink rtl:leading-[1.4]")}>{name}</span>
                <span className="mt-1.5 hidden text-pretty text-[0.9375rem] leading-6 text-ink-soft md:block">{line}</span>
              </button>
            </li>
          ))}
        </ul>
        <p aria-live="polite" className="mt-2 min-h-12 text-[1rem] leading-6 text-ink-soft md:hidden">
          {copy.items[active][1]}
        </p>
        <div aria-hidden className="relative h-20 md:h-24 rtl:-scale-x-100">
          {SHOTS.map((shot, page) => (
            <span key={shot}>
              <Strands path={[LEAVES[page], REACHES[page]]} row={page} lit={page === active} className="max-md:hidden" />
              <Strands path={[LEAVES_PHONE[page], REACHES[page]]} row={page} lit={page === active} className="md:hidden" />
            </span>
          ))}
        </div>
        <div aria-hidden className="relative aspect-[1170/1890] overflow-hidden rounded-[1.25rem] bg-teal-50 shadow-[0_44px_80px_-48px_rgb(17_76_97/0.55)] md:aspect-[8/5] md:rounded-[1.75rem]">
          {SHOTS.map((shot, page) => {
            const arrives = direction === "rtl" ? 100 - REACHES[page] : REACHES[page];
            const open = page === active || page === previous;
            return (
              <motion.div
                key={shot}
                className="absolute inset-0"
                style={{ zIndex: page === active ? 2 : page === previous ? 1 : 0 }}
                initial={false}
                animate={{ clipPath: open ? "inset(0% 0% 0% 0%)" : `inset(0% ${100 - arrives}% 0% ${arrives}%)` }}
                transition={{ duration: page === active && !reduce ? 0.9 : 0, ease: EASE_OUT }}
              >
                <Shot name={shot} language={siteLanguage === "fr" ? "fr" : "en"} />
              </motion.div>
            );
          })}
          <span className="absolute inset-0 z-3 rounded-[inherit] ring-1 ring-inset ring-line-strong" />
        </div>
      </motion.div>
    </HomeSection>
  );
}
