"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { motion } from "framer-motion";
import { LifeBuoy, Phone, X } from "lucide-react";
import { homeSerif } from "@/components/home/fonts";
import { DISPLAY_M, SERIF } from "@/components/home/typography";
import { Veil } from "@/components/home/Veil";
import { LocaleLink as Link } from "@/components/shared/LocaleLink";
import { useRef, useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { linesByCountry } from "@/config/emergency";
import { ROUTES } from "@/lib/config/routes";
import { helpCopy } from "@/lib/i18n/help";
import { cn } from "@/lib/utils";

/**
 * "Need help now": a real link to /help (works without JavaScript), which opens the numbers in a dialog once the page
 * is interactive. Radix gives the focus trap, Escape and aria-modal; focus returns to this link on close.
 * Deliberately sends no analytics event: opening it or calling a number is never recorded.
 */
export function HelpNow({ className, label = "full" }: { className?: string; label?: "full" | "short" | "nav" }) {
  const { siteLanguage: language, direction } = useLanguage();
  const copy = helpCopy[language];
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLAnchorElement>(null);

  return (
    <>
      <Link
        ref={trigger}
        href={ROUTES.help}
        aria-haspopup="dialog"
        onClick={(event) => {
          if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
          event.preventDefault();
          setOpen(true);
        }}
        className={cn(
          "inline-flex min-h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-full border border-teal-900/15 bg-white/80 px-3.5 text-sm  text-teal-900 transition-colors duration-200 hover:border-teal-700 hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-500 sm:text-sm",
          className,
        )}
      >
        <LifeBuoy className="size-4 shrink-0 text-teal-700" strokeWidth={1.75} aria-hidden />
        <span className={cn(label === "short" && "sr-only sm:not-sr-only", label === "nav" && "sr-only sm:not-sr-only lg:sr-only xl:not-sr-only")}>{copy.button}</span>
      </Link>

      <Dialog.Root open={open} onOpenChange={setOpen}>
        <Dialog.Portal>
          <Dialog.Overlay asChild>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.25 }} className="fixed inset-0 z-[90] bg-teal-950/55" />
          </Dialog.Overlay>
          <Dialog.Content
            dir={direction}
            data-lenis-prevent
            aria-describedby={undefined}
            onOpenAutoFocus={(event) => {
              // Radix skips links: here the call comes first.
              event.preventDefault();
              (event.currentTarget as HTMLElement).querySelector<HTMLElement>("a[href^='tel:']")?.focus({ preventScroll: true });
            }}
            onCloseAutoFocus={(event) => {
              event.preventDefault();
              trigger.current?.focus();
            }}
            className={cn(
              homeSerif.variable,
              "fixed inset-x-0 bottom-0 z-[91] max-h-[92dvh] overflow-y-auto overscroll-contain rounded-t-[2rem] bg-white text-ink outline-none sm:inset-x-auto sm:bottom-auto sm:left-1/2 sm:top-1/2 sm:w-[min(52rem,calc(100vw-2rem))] sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-[2.5rem] md:grid md:grid-cols-[17rem_minmax(0,1fr)]",
            )}
          >
            {/* The same fabric as the pages. The number never waits for it. */}
            <div aria-hidden className="relative h-28 bg-ink short:max-md:hidden md:h-auto">
              <Veil form="door" tone="dark" level={0.5} className="absolute inset-0 size-full" />
            </div>
            <div className="p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:p-10 short:p-6">
              <Dialog.Title className={cn(DISPLAY_M, "text-balance pe-12 text-ink max-md:pe-0")}>{copy.title}</Dialog.Title>
              {linesByCountry(language).map(({ country, lines }) =>
                lines.map((line) => (
                  <a key={line.id} href={line.telHref} className="group mt-6 block rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-teal-500 sm:mt-8 short:mt-3">
                    <bdi dir="ltr" className={cn(SERIF, "block text-[clamp(5rem,min(16vw,24svh),8rem)] font-light leading-[0.9] tracking-[-0.04em] text-teal-600 rtl:text-end")}>{line.display}</bdi>
                    <span className="mt-4 block border-t-2 border-gold pt-4 text-[1.0625rem] leading-6 text-ink">{copy.lines[line.labelKey]}</span>
                    <span className="mt-1 block text-[0.9375rem] leading-6 text-ink-soft">
                      {copy.countries[country]} · {line.hours === "24/7" ? copy.allDay : <bdi dir="ltr">{line.hours}</bdi>}
                    </span>
                    <span className="mt-6 flex min-h-14 short:mt-4 items-center justify-center gap-3 rounded-full bg-ink px-6 text-[1.0625rem] text-white transition-colors duration-300 group-hover:bg-gold-300 group-hover:text-ink">
                      <Phone className="size-[1.125rem]" strokeWidth={1.75} aria-hidden />
                      <span>
                        {copy.call} <bdi dir="ltr">{line.display}</bdi>
                      </span>
                    </span>
                  </a>
                )),
              )}
              <p className="mt-6 text-pretty text-[1rem] leading-7 text-ink-soft">{copy.limit}</p>
            </div>
            <Dialog.Close
              aria-label={copy.close}
              className="absolute end-4 top-4 inline-flex size-11 items-center justify-center rounded-full bg-white text-ink transition-colors hover:bg-teal-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-500"
            >
              <X className="size-5" strokeWidth={1.5} aria-hidden />
            </Dialog.Close>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  );
}
