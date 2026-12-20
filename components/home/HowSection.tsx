"use client";

import { LocaleLink as Link } from "@/components/shared/LocaleLink";
import { useLanguage } from "@/contexts/LanguageContext";
import { ROUTES } from "@/lib/config/routes";
import { homeHowCopy } from "@/lib/i18n/homeHow";
import { cn } from "@/lib/utils";
import type { CSSProperties } from "react";
import { HomeSection } from "./HomeSection";
import { SectionHeader } from "./SectionHeader";
import { TREADS, Veil } from "./Veil";
import { DISPLAY_M, DISPLAY_S } from "./typography";

/** Where each step leads, in the order of `copy.steps`. */
const STEP_HREFS: readonly string[] = [ROUTES.signUp, ROUTES.lumina, ROUTES.privacy];

/** Three steps, words only, each one standing on its own tread of the relief. On phones they are read first, above it. */
export const HowSection = () => {
  const { siteLanguage: language } = useLanguage();
  const copy = homeHowCopy[language].how;

  return (
    <HomeSection id="how" labelledBy="how-title" tone="tint" className="!pb-0">
      <SectionHeader variant="editorial" id="how-title" eyebrow={copy.eyebrow} titleA={copy.titleA} titleB={copy.titleB} />

      <div className="relative mt-10 md:mt-0 md:h-[clamp(33rem,72svh,46rem)]">
        <ol role="list" className="relative z-10 grid list-none gap-5 md:h-full md:grid-cols-3 md:gap-10">
          {copy.steps.map((step, index) => (
            <li key={step} style={{ "--tread": `${TREADS[index] * 100}%` } as CSSProperties} className="md:relative">
              <Link href={STEP_HREFS[index]} className="group block rounded-md md:absolute md:inset-x-0 md:bottom-[calc(var(--tread)+2rem)] text-ink outline-none focus-visible:ring-2 focus-visible:ring-teal-500 focus-visible:ring-offset-8 max-md:flex max-md:min-h-11 max-md:gap-5 max-md:py-1.5">
                <span className={cn(DISPLAY_S, "block text-gold-700 max-md:pt-0.5")}>{index + 1}</span>
                <span className={cn(DISPLAY_M, "block max-w-[12em] text-balance md:mt-2 rtl:leading-[1.4]")}>
                  <span className="home-link-line">{step}</span>
                </span>
              </Link>
            </li>
          ))}
        </ol>
        <Veil form="steps" className="relative ms-[calc(50%-50vw)] mt-4 h-72 w-screen max-w-none md:absolute md:bottom-0 md:mt-0 md:h-full" />
      </div>
    </HomeSection>
  );
};
