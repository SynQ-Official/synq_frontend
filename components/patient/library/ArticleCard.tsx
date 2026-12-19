"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, EyeOff } from "lucide-react";
import { DISPLAY_S } from "@/components/home/typography";
import { useLanguage } from "@/contexts/LanguageContext";
import { usePatientCopy } from "@/hooks/usePatientCopy";
import { EASE_OUT } from "@/lib/motion";
import type { LibraryItem } from "@/lib/api/patient-types";
import { fill } from "@/lib/i18n/patient";
import { cn } from "@/lib/utils";

type CardProps = {
  item: LibraryItem;
  index?: number;
  className?: string;
  /** Called when the patient follows the link to the source. */
  onOpen?: (contentId: string) => void;
  /** Called when the patient says the article is not for them; omit to hide the button. */
  onDismiss?: (contentId: string) => void;
};

/**
 * One recommended article on a white sheet: its source, the title
 * (in the patient's language when we have it), the summary and reading time when the backend sent them, and the
 * source document it opens at, in a new tab. Without a URL the card is shown but does not link anywhere.
 */
export function ArticleCard({ item, index = 0, className, onOpen, onDismiss }: CardProps) {
  const { language } = useLanguage();
  const copy = usePatientCopy().library;
  const reduce = useReducedMotion();
  const { content } = item;
  const title = (language === "ar" && content.titleAr) || content.title;
  const because = item.because?.[0];

  const inner = (
    <>
      <span className="flex flex-1 flex-col p-5 sm:p-6">
        {/* The source leads; its gold thread runs the width of the card when the card is pointed at. */}
        <span className="min-h-7 pe-28 text-[0.875rem] text-ink-soft">{content.sourceOrg}</span>
        <span aria-hidden className="mb-5 mt-2 block h-0.5 w-8 rounded-full bg-gold transition-[width] duration-500 ease-out-soft group-hover:w-full motion-reduce:transition-none" />
        {because && <span className="mb-2 text-[0.8125rem] font-medium leading-snug text-teal-700">{copy.because[because]}</span>}
        <span dir="auto" className={cn(DISPLAY_S, "text-ink")}>{title}</span>
        {content.summary && <span dir="auto" className="mt-2 line-clamp-3 text-[0.875rem] leading-6 text-ink-soft">{content.summary}</span>}
        {content.readingTimeMinutes ? (
          <span className="mt-2 text-[0.8125rem] font-medium text-muted-foreground">{fill(copy.minutes, { n: content.readingTimeMinutes })}</span>
        ) : null}

        <span className="mt-auto flex items-end justify-between gap-3 pt-5">
          <span dir="auto" className="min-w-0 text-[0.8125rem] leading-snug text-muted-foreground">
            {content.sourceLabel}
          </span>
          {content.url && (
            <span
              aria-hidden
              className="flex size-9 shrink-0 items-center justify-center rounded-full bg-teal-50 text-teal-700 transition-colors duration-300 group-hover:bg-ink group-hover:text-white"
            >
              <ArrowUpRight className="size-4 transition-transform duration-300 ease-out-soft group-hover:-translate-y-0.5 group-hover:translate-x-0.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5" />
            </span>
          )}
        </span>
        {content.url && (
          <span className="sr-only">
            {copy.readAtSource}{content.sourceOrg ? ` — ${content.sourceOrg}` : ""}. {copy.newTab}
          </span>
        )}
      </span>
    </>
  );

  const surface =
    "group relative flex h-full flex-col overflow-hidden rounded-[1.5rem] border border-line bg-white outline-none transition-[transform,box-shadow] duration-500 ease-out-soft focus-visible:ring-2 focus-visible:ring-teal-500 focus-visible:ring-offset-2";

  return (
    <motion.li
      initial={reduce ? false : { opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: EASE_OUT, delay: Math.min(index, 8) * 0.05 }}
      className={cn("relative", className)}
    >
      {content.url ? (
        <a
          href={content.url}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => onOpen?.(content.id)}
          onAuxClick={() => onOpen?.(content.id)}
          className={cn(surface, "hover:-translate-y-0.5 hover:shadow-[0_20px_44px_-32px_rgb(17_76_97/0.5)]")}
        >
          {inner}
        </a>
      ) : (
        <div className={surface}>{inner}</div>
      )}
      {onDismiss && (
        <button
          type="button"
          onClick={() => onDismiss(content.id)}
          aria-label={copy.notForMeLabel}
          className="absolute end-2 top-2 inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 text-[0.8125rem]  text-ink-soft outline-none transition-colors hover:bg-teal-50 hover:text-ink focus-visible:ring-2 focus-visible:ring-teal-500"
        >
          <EyeOff className="size-3.5" aria-hidden />
          {copy.notForMe}
        </button>
      )}
    </motion.li>
  );
}
