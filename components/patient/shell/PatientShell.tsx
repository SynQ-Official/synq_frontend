"use client";

import { useEffect, type ReactNode } from "react";
import { homeSerif } from "@/components/home/fonts";
import { LuminaOrb, Skeleton } from "@/components/patient/ui/primitives";
import { MotionConfig } from "framer-motion";
import { PatientMobileStrip, PatientRail, PatientTabBar, PatientVerificationNotice } from "@/components/patient/shell/PatientChrome";
import { navFor } from "@/components/patient/shell/nav";
import { BrandLogo } from "@/components/shared/BrandLogo";
import { LogoLoader } from "@/components/shared/LogoLoader";
import { SharingReconfirmGate } from "@/components/patient/consent/SharingReconfirm";
import { TourProvider } from "@/components/patient/tour/TourProvider";
import { Button } from "@/components/ui/button";
import { PatientProvider } from "@/hooks/patient/usePatient";
import { usePatientCopy } from "@/hooks/usePatientCopy";
import { ApiError } from "@/lib/api/client";
import { cn } from "@/lib/utils";

/** Marks the patient's own screens: they wear the public site's look (see "PATIENT SURFACE" in globals.css). */
export const SURFACE = { "data-surface": "clean", "data-portal": "patient" } as const;
const MAIN = "mx-auto w-full max-w-[82rem] px-4 pb-32 pt-4 sm:px-6 lg:px-10 lg:pb-16 lg:pt-6";
const RAIL = "lm-rail sticky top-0 hidden h-dvh w-[17rem] shrink-0 self-start lg:flex lg:flex-col";

/** Marks <html> too, so dialogs and popovers, which open outside the frame, wear the same look. */
export function usePatientSurface() {
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.surface = "clean";
    root.dataset.portal = "patient";
    root.classList.add(homeSerif.variable);
    return () => {
      delete root.dataset.surface;
      delete root.dataset.portal;
      root.classList.remove(homeSerif.variable);
    };
  }, []);
}

/** Full-screen calm loader for the immersive screens (the welcome), which have no dashboard frame. */
export function PatientLoading() {
  const copy = usePatientCopy();
  return (
    <div {...SURFACE} className="lm-canvas flex min-h-dvh items-center justify-center">
      <LogoLoader label={copy.common.loading} />
    </div>
  );
}

/**
 * The dashboard's frame before the patient's profile is known: the same rail, strip and tab bar the
 * real shell uses, with soft placeholders where the patient's own details and screens will appear.
 * Navigation is never blocked by a full-screen loader; the real shell replaces this in place.
 */
export function PatientShellSkeleton() {
  const copy = usePatientCopy();
  const items = navFor(undefined).filter((item) => item.key !== "settings");

  return (
    <div {...SURFACE} className={cn(homeSerif.variable, "lm-canvas min-h-dvh text-foreground lg:flex")} aria-busy="true">
      <aside aria-hidden className={RAIL}>
        <div className="px-5 pb-4 pt-6">
          <BrandLogo size="md" href={null} />
        </div>
        <div className="mx-3 flex items-center gap-3 p-2">
          <span className="size-10 shrink-0 rounded-full bg-ink/10 motion-safe:animate-pulse" />
          <span className="flex-1 space-y-2">
            <span className="block h-3 w-24 rounded-full bg-ink/10 motion-safe:animate-pulse" />
            <span className="block h-2.5 w-16 rounded-full bg-ink/10 motion-safe:animate-pulse" />
          </span>
        </div>
        <nav className="flex-1 space-y-1 px-3 py-4">
          {items.map(({ key, icon: Icon }) => (
            <span key={key} className="lm-nav-link opacity-60">
              <Icon className="size-[1.125rem] shrink-0" aria-hidden />
              {copy.shell.nav[key]}
            </span>
          ))}
        </nav>
      </aside>

      <div className="min-w-0 flex-1">
        <div aria-hidden className="lm-topbar flex items-center justify-between gap-3 px-4 pb-3 pt-4 sm:px-6 lg:hidden">
          <BrandLogo size="md" href={null} />
          <Skeleton className="size-11 rounded-full" />
        </div>
        <main className={MAIN}>
          <p role="status" className="sr-only">{copy.common.loading}</p>
          <div aria-hidden className="space-y-6">
            <div className="space-y-3">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-9 w-2/3 max-w-md" />
              <Skeleton className="h-4 w-1/2 max-w-sm" />
            </div>
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              <Skeleton className="h-48 md:col-span-2 xl:col-span-1" />
              <Skeleton className="h-48" />
              <Skeleton className="h-48 md:col-span-2 xl:col-span-1" />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

function PatientLoadError({ retry, error }: { retry: () => void; error: Error | null }) {
  const copy = usePatientCopy();
  // A slow answer is not the same as a broken one: say so, calmly.
  const message = error instanceof ApiError && error.isTimeout ? copy.live.stream.slow : copy.common.loadError;
  return (
    <div {...SURFACE} className="lm-canvas flex min-h-dvh flex-col items-center justify-center gap-4 px-6 text-center" role="alert">
      <LuminaOrb size={56} breathe={false} />
      <p className="max-w-sm text-sm text-muted-foreground">{message}</p>
      <Button onClick={retry}>{copy.common.retry}</Button>
    </div>
  );
}

/**
 * Auth + onboarding gate for any screen that needs the signed-in patient (dashboard and welcome).
 * `pending` is what shows until the profile is known: the dashboard passes its own frame; immersive
 * screens fall back to the calm loader.
 */
export function PatientGate({ children, pending }: { children: ReactNode; pending?: ReactNode }) {
  return (
    <PatientProvider pending={pending ?? <PatientLoading />} redirecting={<PatientLoading />} errorFallback={(retry, error) => <PatientLoadError retry={retry} error={error} />}>
      {children}
    </PatientProvider>
  );
}

/** The signed-in patient's frame: navigation rail (profile, language, notifications), mobile tab bar and a skip link. */
export function PatientChrome({ children }: { children: ReactNode }) {
  const copy = usePatientCopy();

  // Popovers and dialogs render outside this frame, so the surface is also set on <html> for them.
  usePatientSurface();

  return (
    <PatientGate pending={<PatientShellSkeleton />}>
      <TourProvider>
        <MotionConfig reducedMotion="user">
        <div {...SURFACE} className={cn(homeSerif.variable, "lm-canvas min-h-dvh text-foreground lg:flex")}>
          <a
            href="#patient-main"
            className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:shadow-lg"
          >
            {copy.shell.skipToContent}
          </a>
          <PatientRail />
          <div className="min-w-0 flex-1">
            <PatientMobileStrip />
            <main id="patient-main" className={MAIN}>
              <PatientVerificationNotice />
              <SharingReconfirmGate />
              {children}
            </main>
          </div>
          <PatientTabBar />
        </div>
        </MotionConfig>
      </TourProvider>
    </PatientGate>
  );
}
