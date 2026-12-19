"use client";

import { useLanguage } from "@/contexts/LanguageContext";
import { cn } from "@/lib/utils";
import { LABEL } from "./typography";

const ITEM = "inline-flex items-center gap-2.5 whitespace-nowrap text-[0.9375rem] text-ink-soft";

type PartnerLogosProps = {
  hidden?: boolean;
  backedLabel: string;
  backedNames: readonly string[];
};

/** Only the programmes SynQ has actually joined; vendor credit programmes are not partners and are not listed. */
export function PartnerLogos({ hidden, backedLabel, backedNames }: PartnerLogosProps) {
  return (
    <>
      <span aria-hidden={hidden} className={ITEM}>
        <span className="text-[0.8125rem] text-gold-700">{backedLabel}</span>
        <span className="h-5 w-px bg-line-strong" aria-hidden />
        <span>{backedNames.join("  ·  ")}</span>
      </span>
    </>
  );
}

/** The programmes line under the hero: one static line (no ticker), read once by screen readers and crawlers. */
export function PartnerStrip() {
  const { dictionary } = useLanguage();
  const home = dictionary.home;
  return (
    <div role="group" aria-labelledby="partners-label" className="page-container flex w-full flex-wrap items-center justify-between gap-x-8 gap-y-1">
      <p id="partners-label" className={cn(LABEL, "shrink-0 text-ink-soft")}>
        {home.partnerBackedLabel}
      </p>
      <PartnerLogos backedLabel={home.partners} backedNames={home.partnerBackedNames} />
    </div>
  );
}
