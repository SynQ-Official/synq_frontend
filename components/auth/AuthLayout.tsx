"use client";

import { ShieldCheck } from "lucide-react";
import { LocaleLink as Link } from "@/components/shared/LocaleLink";
import { useState, type FormEvent, type ReactNode } from "react";
import { AuthBrandPanel, type AuthAudience } from "@/components/auth/AuthBrandPanel";
import { homeSerif } from "@/components/home/fonts";
import { SERIF } from "@/components/home/typography";
import { SiteHeader } from "@/components/layout/site-header";
import { LegalLinks } from "@/components/legal/LegalLinks";
import { LogoLoader } from "@/components/shared/LogoLoader";
import { Toaster } from "@/components/ui/sonner";
import { useLanguage } from "@/contexts/LanguageContext";
import { useLanguageTransition } from "@/hooks/useLanguageTransition";
import { BRAND } from "@/lib/config/brand";
import { cn } from "@/lib/utils";

/** How far the curtain stands open before anything is typed. */
const AJAR = 0.12;

/** The share of the form's fields that hold something. */
function filled(form: HTMLElement) {
  const fields = [...form.querySelectorAll<HTMLInputElement>("input:not([type=checkbox]):not([type=radio]), select, textarea")];
  return fields.length ? fields.filter((field) => field.value.trim()).length / fields.length : 0;
}

/**
 * Shell for every page that opens an account or a session: the public header, the form on the plain canvas, and beside
 * it on wide screens a curtain that opens as the form fills. On phones the form is the whole page.
 */
export function AuthLayout({ children, audience = "patient" }: { children: ReactNode; audience?: AuthAudience }) {
  const { direction, dictionary } = useLanguage();
  const scope = useLanguageTransition<HTMLElement>();
  const [open, setOpen] = useState(AJAR);
  const follow = (event: FormEvent<HTMLElement>) => setOpen(AJAR + (1 - AJAR) * filled(event.currentTarget));

  return (
    <div dir={direction} data-portal={audience === "parent" ? "family" : undefined} className={cn(homeSerif.variable, "relative isolate flex min-h-dvh flex-col overflow-x-clip bg-white text-ink")}>
      {/* Validation and sign-in failures surface here as well as inline, so they are never missed. */}
      <Toaster position="top-center" richColors closeButton dir={direction} />

      <SiteHeader variant="public" />

      <main
        ref={scope}
        className="page-container relative flex flex-1 flex-col pb-12 pt-8 sm:pb-16 sm:pt-12 lg:grid lg:grid-cols-[minmax(0,30rem)_minmax(0,1fr)] lg:items-start lg:gap-14 lg:pt-4 xl:gap-24"
      >
        <div onInput={follow} className="mx-auto flex w-full max-w-[30rem] flex-1 flex-col justify-start lg:min-h-[calc(100dvh-7rem)] lg:max-w-none lg:justify-center lg:py-8">
          {children}
        </div>
        <AuthBrandPanel audience={audience} open={open} />
      </main>

      <footer className="page-container relative flex flex-wrap items-center justify-center gap-x-4 gap-y-1 pb-[max(1.5rem,env(safe-area-inset-bottom))] text-[0.875rem] text-ink-soft sm:justify-between">
        <p className="inline-flex items-center gap-2">
          <ShieldCheck className="size-4 shrink-0 text-sage-700" aria-hidden />
          © {new Date().getFullYear()} {BRAND.name}
        </p>
        <LegalLinks />
        <Link href="/support" className="inline-flex min-h-10 items-center rounded-md transition-colors duration-200 hover:text-teal-700">
          <span className="home-link-line">{dictionary.nav.support}</span>
        </Link>
      </footer>
    </div>
  );
}

/** The form sits on the page itself: no card. */
export const AUTH_CARD = "relative w-full";

/** Auth headings in the home page's display serif (Arabic keeps the sans, a little heavier). */
export const AUTH_TITLE = `${SERIF} text-[clamp(2.5rem,2.2vw+1.4rem,3.75rem)] font-light leading-[1.04] tracking-[-0.03em] text-ink rtl:leading-[1.3] rtl:tracking-normal`;

/**
 * Shown while the page works out whether the visitor already has a session (and while it redirects them). It covers
 * the whole screen — header, form and brand panel included — so a signed-in visitor never sees the sign-in page at all.
 */
export function AuthLoading() {
  return (
    <div role="status" aria-live="polite" className="fixed inset-0 z-[100] flex items-center justify-center bg-canvas">
      <LogoLoader size={64} className="w-full" />
    </div>
  );
}
