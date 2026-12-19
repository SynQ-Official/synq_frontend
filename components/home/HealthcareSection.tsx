"use client";

import { useLanguage } from "@/contexts/LanguageContext";
import { ROUTES } from "@/lib/config/routes";
import { healthcareCopy } from "@/lib/i18n/healthcare";
import { cn } from "@/lib/utils";
import { HomeSection } from "./HomeSection";
import { MoreLink } from "./Links";
import { SectionHeader } from "./SectionHeader";
import { Veil } from "./Veil";
import { DISPLAY_S } from "./typography";

/** Who stays in charge: the words hold the centre and everything else turns around them. */
export const HealthcareSection = () => {
  const { siteLanguage: language } = useLanguage();
  const copy = healthcareCopy[language];

  return (
    <HomeSection id="healthcare" labelledBy="healthcare-title" tone="deep" className="grid min-h-[calc(100svh+3.5rem)] content-center !overflow-hidden !py-40 md:!pb-32 md:!pt-20">
      <Veil form="ring" tone="dark" className="absolute inset-x-0 top-0 -z-10 h-[calc(100%-2rem)] w-full md:h-[calc(100%-3.5rem)]" />
      <SectionHeader variant="editorial" tone="dark" align="center" id="healthcare-title" eyebrow={copy.eyebrow} titleA={copy.titleA} titleB={copy.titleB} className="max-w-2xl" />
      <ul role="list" className="mx-auto mt-10 grid max-w-3xl list-none max-md:max-w-[17rem] md:mt-12 md:max-lg:max-w-xl md:grid-cols-3">
        {copy.limits.map((limit) => (
          <li key={limit} className={cn(DISPLAY_S, "flex items-center justify-center text-balance border-white/25 px-5 py-4 text-center text-white max-md:[&+li]:border-t md:py-2 md:[&+li]:border-s")}>
            {limit}
          </li>
        ))}
      </ul>
      <div className="mx-auto mt-8 flex max-w-[17rem] justify-center md:mt-12 md:max-w-none">
        <MoreLink href={ROUTES.privacy} tone="dark">
          {copy.link}
        </MoreLink>
      </div>
    </HomeSection>
  );
};
