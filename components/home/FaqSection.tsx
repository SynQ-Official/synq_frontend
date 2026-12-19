"use client";

import { useLanguage } from "@/contexts/LanguageContext";
import { EMERGENCY_LINES } from "@/config/emergency";
import { homeSpacesCopy } from "@/lib/i18n/homeSpaces";
import { REVEAL_VIEWPORT, fadeUp, stagger } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { Plus } from "lucide-react";
import { Fragment } from "react";
import { HomeSection } from "./HomeSection";
import { SectionHeader } from "./SectionHeader";
import styles from "./home.module.css";
import { DISPLAY_S } from "./typography";

/**
 * Fills `{tn}` in an answer with the emergency numbers from config/emergency.ts, as tel: links. No number is
 * written in the copy or here.
 */
const NUMBER_IDS: Record<string, string> = { "{tn}": "tn-samu" };

function withEmergencyNumbers(text: string) {
  return text.split(/(\{tn\})/).map((part, index) => {
    const id = NUMBER_IDS[part];
    const line = id ? EMERGENCY_LINES.find((item) => item.id === id) : undefined;
    if (!line) return <Fragment key={index}>{part}</Fragment>;
    return (
      <a key={index} href={line.telHref} className="whitespace-nowrap rounded-md font-medium text-teal-700 underline decoration-teal-700/30 underline-offset-4 hover:decoration-teal-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-500">
        <bdi dir="ltr">{line.display}</bdi>
      </a>
    );
  });
}

/**
 * Questions as native disclosures: they work without script and keep their keyboard support; the mark turns from + to ×
 * and fills when open. The answers are in the page's HTML either way.
 */
export function FaqList({ items, className }: { items: readonly (readonly [question: string, answer: string])[]; className?: string }) {
  return (
    <motion.ul variants={stagger(0.08, 0.05)} initial="hidden" whileInView="show" viewport={REVEAL_VIEWPORT} className={cn(styles.answers, "border-t border-line-strong", className)}>
      {items.map(([question, answer]) => (
        <motion.li key={question} variants={fadeUp(0, 14)} className="border-b border-line-strong">
          <details className="group">
            <summary className="flex min-h-11 cursor-pointer list-none items-start gap-5 rounded-md py-7 outline-none focus-visible:ring-2 focus-visible:ring-teal-500 sm:gap-7 [&::-webkit-details-marker]:hidden">
              <h3 className={cn(DISPLAY_S, "flex-1 text-pretty text-ink transition-colors duration-300 group-hover:text-teal-700")}>{question}</h3>
              <span
                aria-hidden
                className="mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-full border border-line-strong text-teal-700 transition-[background-color,border-color,color,transform] duration-300 ease-out group-open:rotate-45 group-open:border-teal-700 group-open:bg-teal-700 group-open:text-white group-hover:border-teal-700 motion-reduce:transition-none"
              >
                <Plus className="size-4" strokeWidth={1.75} />
              </span>
            </summary>
            <p className="max-w-[58ch] pb-8 pe-14 text-pretty text-[1.0625rem] leading-[1.75] text-ink-soft">{withEmergencyNumbers(answer)}</p>
          </details>
        </motion.li>
      ))}
    </motion.ul>
  );
}

/** Common questions. */
export const FaqSection = () => {
  const { siteLanguage: language } = useLanguage();
  const copy = homeSpacesCopy[language].faq;

  return (
    <HomeSection id="faq" labelledBy="faq-title" tone="base">
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-10">
        <div className="lg:sticky lg:top-32 lg:col-span-5 lg:self-start">
          <SectionHeader variant="editorial" id="faq-title" eyebrow={copy.eyebrow} titleA={copy.titleA} titleB={copy.titleB} />
        </div>

        <FaqList items={copy.items} className="lg:col-span-7" />
      </div>
    </HomeSection>
  );
};
