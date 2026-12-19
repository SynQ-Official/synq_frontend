"use client";

import { useLanguage } from "@/contexts/LanguageContext";
import { homeStoryCopy } from "@/lib/i18n/homeStory";
import { cn } from "@/lib/utils";
import { WordReveal } from "./AnimationUtilities";
import { PartnerStrip } from "./PartnerLogos";
import { Veil } from "./Veil";
import { ACCENT_LIGHT, DISPLAY_L, DISPLAY_M } from "./typography";

/**
 * What SynQ is, for someone who has never heard of it. One stream crosses the page and says it: scattered where Mira
 * orients, following the days with Lumina, a single thread when it reaches the clinician.
 */
export const WhatSection = () => {
  const { siteLanguage: language } = useLanguage();
  const copy = homeStoryCopy[language].what;

  return (
    <section id="what" aria-labelledby="what-title" className="relative isolate flex min-h-[100svh] flex-col overflow-hidden bg-canvas pb-14 md:pb-20">
      <div className="page-container grid w-full gap-x-10 gap-y-5 pt-20 md:pt-24 lg:grid-cols-12 lg:items-end">
        <h2 id="what-title" className={cn(DISPLAY_L, "text-balance text-ink lg:col-span-8 rtl:leading-[1.3]")}>
          <WordReveal>{copy.titleA}</WordReveal>{" "}
          <WordReveal className={ACCENT_LIGHT} delay={0.12}>
            {copy.titleB}
          </WordReveal>
        </h2>
        <p className="max-w-[60ch] text-pretty text-[clamp(1.0625rem,0.4vw+0.95rem,1.25rem)] leading-[1.6] text-ink lg:col-span-4 lg:pb-2">{copy.lead}</p>
      </div>

      <div className="relative min-h-56 flex-1 md:min-h-72">
        <Veil form="stream" className="absolute inset-0 size-full" />
      </div>

      <div className="page-container w-full">
        <ul role="list" className="grid list-none gap-7 pb-10 md:grid-cols-3 md:gap-10 md:pb-12">
          {copy.voices.map(([name, line]) => (
            <li key={name}>
              <h3 className={cn(DISPLAY_M, "text-[clamp(1.75rem,1.6vw+0.9rem,2.5rem)] leading-[1.1] text-ink rtl:leading-[1.35]")}>{name}</h3>
              <p className="mt-2 max-w-[34ch] text-pretty text-[1.0625rem] leading-[1.5] text-ink-soft">{line}</p>
            </li>
          ))}
        </ul>
      </div>
      <PartnerStrip />
    </section>
  );
};
