"use client";

import { ACCENT_DARK, DISPLAY_L } from "@/components/home/typography";
import { Veil } from "@/components/home/Veil";
import { useLanguage } from "@/contexts/LanguageContext";
import { familyCopy } from "@/lib/family/copy";
import { accessCopy } from "@/lib/i18n/access";
import { EASE_OUT } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

/** Who the page beside the panel is for: the panel speaks to them (patients, parents, or clinicians applying). */
export type AuthAudience = "patient" | "parent" | "clinic";

/** Wide screens only: the curtain, `open` from 0 to 1, and one sentence under it. It stays in view while a long form scrolls. */
export function AuthBrandPanel({ audience, open }: { audience: AuthAudience; open: number }) {
  const { dictionary, siteLanguage: language } = useLanguage();
  const brand =
    audience === "clinic" ? accessCopy[language].clinic.brand : audience === "parent" ? familyCopy[language].auth.panel : dictionary.auth.brand;

  return (
    <motion.aside
      aria-labelledby="auth-brand-title"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.8, ease: EASE_OUT }}
      className="relative isolate hidden h-[calc(100dvh-7rem)] min-h-[34rem] overflow-hidden rounded-[2.5rem] bg-ink text-white lg:sticky lg:top-24 lg:flex lg:flex-col"
    >
      <div className="relative min-h-0 flex-1">
        <Veil form="door" tone="dark" level={open} className="absolute inset-0 size-full" />
      </div>
      <div className="border-t border-white/15 p-8 xl:p-10">
        <h2 id="auth-brand-title" className={cn(DISPLAY_L, "text-balance text-[clamp(2rem,1.8vw+1rem,3rem)] leading-[1.08] text-white rtl:leading-[1.35]")}>
          {brand.titleA} <span className={ACCENT_DARK}>{brand.titleB}</span>
        </h2>
        <p className="mt-4 max-w-[54ch] text-pretty text-[1.0625rem] leading-[1.6] text-teal-100">{brand.body}</p>
      </div>
    </motion.aside>
  );
}
