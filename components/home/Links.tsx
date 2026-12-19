"use client";

import { LocaleLink as Link } from "@/components/shared/LocaleLink";
import { cn } from "@/lib/utils";
import { ArrowRight } from "lucide-react";
import type { ReactNode } from "react";

const FOCUS_RING = "focus-visible:outline-2 focus-visible:outline-offset-4";

/** The one primary action of a block: a pill that floods with champagne from below on hover. */
export function PrimaryLink({ href, tone = "dark", children }: { href: string; tone?: "dark" | "light"; children: ReactNode }) {
  return (
    <Link
      href={href}
      className={cn(
        "group relative isolate inline-flex min-h-12 items-center gap-3 overflow-hidden rounded-full px-6 py-2.5 leading-snug text-[0.9375rem] shadow-[0_18px_36px_-22px_rgb(17_76_97/0.6)] transition-transform duration-200 ease-out-soft active:scale-[0.98]",
        FOCUS_RING,
        tone === "dark" ? "bg-ink text-white focus-visible:outline-teal-500" : "bg-white text-ink focus-visible:outline-gold-300",
      )}
    >
      <span aria-hidden className="absolute inset-0 -z-10 origin-bottom scale-y-0 rounded-full bg-gold-300 transition-transform duration-700 ease-out-soft group-hover:scale-y-100 motion-reduce:transition-none" />
      <span className="transition-colors duration-500 group-hover:text-ink">{children}</span>
      <ArrowRight className="size-4 shrink-0 transition-transform duration-500 ease-out-soft group-hover:translate-x-1 group-hover:text-ink rtl:-scale-x-100 rtl:group-hover:-translate-x-1" aria-hidden />
    </Link>
  );
}

/** A quiet secondary link with the drawn underline. */
export function MoreLink({ href, tone = "light", children }: { href: string; tone?: "light" | "dark"; children: ReactNode }) {
  return (
    <Link
      href={href}
      className={cn(
        "group inline-flex min-h-11 items-center gap-2 rounded-md text-[0.9375rem]",
        FOCUS_RING,
        tone === "dark" ? "text-white focus-visible:outline-gold-300" : "text-teal-700 focus-visible:outline-teal-500",
      )}
    >
      <span className="home-link-line">{children}</span>
      <ArrowRight className="size-4 shrink-0 transition-transform duration-300 group-hover:translate-x-0.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5" aria-hidden />
    </Link>
  );
}
