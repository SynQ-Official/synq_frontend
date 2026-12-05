"use client";

import { useLanguage } from "@/contexts/LanguageContext";
import { ROUTES } from "@/lib/config/routes";
import { homeHowCopy } from "@/lib/i18n/homeHow";
import { REVEAL_VIEWPORT, fadeUp, stagger } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { LocaleLink as Link } from "@/components/shared/LocaleLink";
import { HomeSection } from "./HomeSection";
import { SectionHeader } from "./SectionHeader";
import { DISPLAY_S } from "./typography";

/** Where each step leads, in the order of `copy.steps`. */
const STEP_HREFS: readonly string[] = [ROUTES.mira, ROUTES.lumina, ROUTES.privacy];

/** The three steps after sign-up. Each title links to the page that explains that step. */
export const HowSection = () => {
  const { siteLanguage: language } = useLanguage();
  const copy = homeHowCopy[language].how;

  return (
    <HomeSection id="how" labelledBy="how-title" tone="tint">
      <SectionHeader variant="editorial" id="how-title" layout="split" eyebrow={copy.eyebrow} titleA={copy.titleA} titleB={copy.titleB} intro={copy.intro} />

      {/* list-none keeps the grid layout; role="list" keeps the list semantics that some browsers drop with it. */}
      <motion.ol role="list" variants={stagger(0.12, 0.1)} initial="hidden" whileInView="show" viewport={REVEAL_VIEWPORT} className="mt-12 grid list-none grid-cols-1 gap-10 md:mt-16 md:grid-cols-3 md:gap-8 lg:gap-12">
        {copy.steps.map(([title, line], index) => (
          <motion.li key={index} variants={fadeUp(0, 20)} className="flex flex-col border-t-2 border-teal-900 pt-6">
            <span aria-hidden className="text-[0.9375rem] font-medium tabular-nums text-teal-700">
              {index + 1}
            </span>
            <h3 className={cn(DISPLAY_S, "mt-4 text-balance text-ink")}>
              <Link href={STEP_HREFS[index]} className="rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal-500 hover:text-teal-700">
                {title}
              </Link>
            </h3>
            <p className="mt-3 max-w-[38ch] text-pretty text-[1rem] leading-[1.7] text-ink-soft">{line}</p>
          </motion.li>
        ))}
      </motion.ol>
    </HomeSection>
  );
};
