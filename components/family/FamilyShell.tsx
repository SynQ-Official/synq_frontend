"use client";

import { LocaleLink as Link } from "@/components/shared/LocaleLink";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import { LayoutDashboard, LogOut, Settings, Siren, UserRound, type LucideIcon } from "lucide-react";
import { MotionConfig } from "framer-motion";
import { BrandLogo } from "@/components/shared/BrandLogo";
import { EmailVerificationBanner } from "@/components/auth/EmailVerificationBanner";
import { HelpNow } from "@/components/help/HelpNow";
import { LanguageSwitcher } from "@/components/shared/LanguageSwitcher";
import { LogoLoader, LogoSpinner } from "@/components/shared/LogoLoader";
import { familyApi, type ChildLink } from "@/lib/family/api";
import { hasOpenSpace } from "@/lib/family/logic";
import { signInHref } from "@/lib/config/auth-role";
import { useFamilyRealtime } from "@/hooks/family/useFamilyRealtime";
import { ensureFamilySession, familySession, familySignOut } from "@/lib/family/session";
import { cn } from "@/lib/utils";
import { clearSosCache, flushSos, refreshKits } from "@/lib/family/sos";
import { closeCrisis, getCrisis, subscribeCrisis } from "@/lib/patient/crisis-store";
import { SosMode } from "./SosMode";
import { initialOf, useFamilyCopy, useLoad } from "./ui";

// ---------------------------------------------------------------- frame
/**
 * Chrome of the parent portal, with its gate: no parent session, no page. The patient app's session is never read here,
 * and this portal never opens inside the patient shell. It has its own frame (rail on large screens, thumb-reach tabs
 * on small ones) and its design system (`./ui`, `app/family/family.css`). `useSearchParams` (the "Me" view, `?view=me`) needs the Suspense boundary.
 */
export function FamilyShell(props: { children: ReactNode; guarded?: boolean }) {
  return <Suspense fallback={null}><FamilyShellFrame {...props} /></Suspense>;
}

function FamilyShellFrame({ children, guarded = true }: { children: ReactNode; guarded?: boolean }) {
  const { t, dir } = useFamilyCopy();
  const router = useRouter();
  const pathname = usePathname();
  const meView = useSearchParams().get("view") === "me";
  const signedIn = useSyncExternalStore(familySession.subscribe, familySession.state, () => null);
  const [signingOut, setSigningOut] = useState(false);
  const [sos, setSos] = useState(false);
  const crisis = useSyncExternalStore(subscribeCrisis, getCrisis, () => null);
  const family = crisis?.surface === "family" ? crisis : null;

  useEffect(() => {
    if (guarded) void ensureFamilySession();
  }, [guarded]);
  useFamilyRealtime(guarded && signedIn === true);
  useEffect(() => {
    if (guarded && signedIn === false) router.replace(signInHref("parent", pathname));
  }, [guarded, signedIn, router, pathname]);
  // SOS is prepared in a calm moment and queued openings are sent when the network is back. No session, no cached data.
  useEffect(() => {
    if (!guarded || signedIn === null) return;
    if (!signedIn) return clearSosCache();
    const sync = () => { void flushSos().then(refreshKits); };
    sync();
    window.addEventListener("online", sync);
    return () => window.removeEventListener("online", sync);
  }, [guarded, signedIn]);
  // Popovers render outside this frame, so the surface and portal are also set on <html> for them (as the patient shell does).
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.surface = "clean";
    root.dataset.portal = "family";
    return () => { delete root.dataset.surface; delete root.dataset.portal; };
  }, []);

  // Ends the PARENT session only (its own cookie and token): a patient session in the same browser is untouched.
  const signOut = async () => {
    setSigningOut(true);
    await familySignOut().catch(() => undefined);
    clearSosCache();
    router.replace(signInHref("parent"));
  };

  if (!guarded) {
    return (
      <div dir={dir} data-portal="family" data-surface="clean" className="lm-canvas min-h-dvh text-ink">
        <header className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 pt-5 sm:px-6">
          <BrandLogo size="sm" href="/" />
          <div className="flex items-center gap-1.5">
            <HelpNow label="short" />
            <LanguageSwitcher variant="menu" />
          </div>
        </header>
        <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">{children}</main>
        <footer className="mx-auto max-w-5xl px-4 pb-8 text-xs leading-relaxed text-ink-muted sm:px-6">{t.disclaimer}</footer>
      </div>
    );
  }

  if (signedIn !== true) {
    return (
      <div dir={dir} data-portal="family" data-surface="clean" className="lm-canvas flex min-h-dvh items-center justify-center" aria-busy>
        <LogoLoader label={t.loading} />
      </div>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <div dir={dir} data-portal="family" data-surface="clean" className="lm-canvas min-h-dvh text-ink lg:flex">
        <a href="#family-main" className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:shadow-lg">{t.nav.skip}</a>
        {sos && <SosMode onClose={() => { setSos(false); closeCrisis(); }} currentChildId={/\/family\/children\/([^/]+)/.exec(pathname)?.[1]} />}
        {/* A crisis answer from any family save opens SOS here, once, without recording a parent-opened event. */}
        {!sos && family && <SosMode auto onClose={closeCrisis} currentChildId={family.childId} noClinician={family.clinicianNotified === false} />}
        <FamilyRail pathname={pathname} meView={meView} signingOut={signingOut} onSignOut={() => void signOut()} onSos={() => setSos(true)} />
        <div className="min-w-0 flex-1">
          <FamilyMobileTop onSos={() => setSos(true)} />
          <main id="family-main" className="mx-auto w-full max-w-[80rem] px-4 pb-12 pt-4 sm:px-6 lg:px-8 lg:pt-6">
            <FamilyVerificationNotice />
            {children}
          </main>
          <footer className="mx-auto w-full max-w-[80rem] px-4 pb-28 text-xs leading-relaxed text-ink-muted sm:px-6 lg:px-8 lg:pb-8">{t.disclaimer}</footer>
        </div>
      </div>
    </MotionConfig>
  );
}

/** A soft notice while the parent's e-mail is unconfirmed; the portal stays usable. Reads the same parent profile as the rail. */
function FamilyVerificationNotice() {
  const me = useLoad(() => familyApi.me().then((r) => r.data), []);
  if (me.data?.isEmailVerified !== false) return null;
  return <div className="mb-5"><EmailVerificationBanner audience="parent" /></div>;
}

/** The persistent SOS entry: always one tap away on every signed-in family page. */
function SosButton({ onOpen, wide = false }: { onOpen: () => void; wide?: boolean }) {
  const { t } = useFamilyCopy();
  return (
    // The patient app's SOS: visible, never alarming. A rose outline with dark text, solid only on hover or press.
    <button type="button" aria-label={t.sos.open} onClick={onOpen}
      className={cn("group inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-full border border-rose-300 bg-white px-4 text-sm font-medium text-ink transition-colors duration-200 hover:border-rose-600 hover:bg-rose-600 hover:text-white active:bg-rose-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-500", wide && "w-full")}>
      <Siren className="size-4 shrink-0 text-rose-600 transition-colors group-hover:text-white" aria-hidden />
      {t.sos.button}
    </button>
  );
}

/** One rail row, as in the patient rail: icon tile (or the child's initial), label, and the pill on the current page. */
function RailLink({ href, active, icon: Icon, avatar, children }: { href: string; active: boolean; icon?: LucideIcon; avatar?: string; children: ReactNode }) {
  return (
    <Link href={href} aria-current={active ? "page" : undefined} className="lm-nav-link isolate">
      {active && <span aria-hidden className="lm-rail-pill" />}
      <span aria-hidden className="lm-nav-icon">
        {Icon ? <Icon className="size-[1.0625rem] shrink-0" /> : <span className="text-[0.8125rem] font-semibold">{avatar}</span>}
      </span>
      <span className="min-w-0 flex-1 truncate" dir="auto">{children}</span>
    </Link>
  );
}

/** Desktop rail, as in the patient app: brand and language, the parent's card, the family screens, each child; settings and sign-out; SOS pinned. */
function FamilyRail({ pathname, meView, signingOut, onSignOut, onSos }: { pathname: string; meView: boolean; signingOut: boolean; onSignOut: () => void; onSos: () => void }) {
  const { t } = useFamilyCopy();
  const me = useLoad(() => familyApi.me().then((r) => r.data), []);
  const kids = useLoad(() => familyApi.children().then((r) => r.data.filter((c) => hasOpenSpace(c))), []);
  const name = me.data ? `${me.data.firstName} ${me.data.lastName}`.trim() : "";

  return (
    <>
    <FamilyTabBar pathname={pathname} meView={meView} kids={kids.data ?? []} />
    <aside className="lm-rail sticky top-4 m-4 me-0 hidden h-[calc(100dvh-2rem)] w-64 shrink-0 self-start overflow-y-auto overscroll-contain lg:flex lg:flex-col">
      <div className="flex items-center justify-between gap-2 px-4 pb-3 pt-5">
        <span className="inline-flex rounded-2xl bg-white/90 px-3 py-1.5 shadow-sm">
          <BrandLogo size="sm" href="/family" />
        </span>
        <LanguageSwitcher variant="menu" />
      </div>

      <div className="px-3">
        <Link href="/family/settings" className="lm-rail-profile flex items-center gap-3 p-2.5 transition-colors duration-200 hover:bg-teal-50/60 focus-visible:outline-2 focus-visible:outline-offset-2">
          <span aria-hidden className="lm-avatar inline-flex size-11 shrink-0 items-center justify-center rounded-full text-base">{initialOf(me.data?.firstName)}</span>
          <span className="min-w-0">
            {name ? <span className="block truncate text-sm leading-tight text-ink" dir="auto">{name}</span> : <span className="lm-skeleton block h-3 w-24" />}
            <span className="mt-1 flex items-center gap-1.5 text-xs text-ink-muted">
              <span aria-hidden className="size-1.5 shrink-0 rounded-full bg-teal-500" />
              <span className="truncate">{t.nav.parent}</span>
            </span>
          </span>
        </Link>
      </div>

      <nav aria-label={t.nav.label} className="flex-1 px-3 pb-3 pt-1">
        <div role="group" aria-labelledby="rail-group-family">
          <p id="rail-group-family" className="lm-rail-group">{t.shell.family}</p>
          <div className="space-y-0.5">
            <RailLink href="/family" icon={LayoutDashboard} active={pathname === "/family" && !meView}>{t.shell.overview}</RailLink>
            <RailLink href="/family?view=me" icon={UserRound} active={pathname === "/family" && meView}>{t.nav.me}</RailLink>
          </div>
        </div>
        {(kids.data?.length ?? 0) > 0 && (
          <div role="group" aria-labelledby="rail-group-children">
            <p id="rail-group-children" className="lm-rail-group">{t.nav.spaces}</p>
            <div className="space-y-0.5">
              {kids.data!.map((c) => (
                <RailLink key={c.childId} href={`/family/children/${c.childId}`} avatar={initialOf(c.firstName)} active={pathname.startsWith(`/family/children/${c.childId}`)}>{c.firstName}</RailLink>
              ))}
            </div>
          </div>
        )}
      </nav>

      <div className="space-y-0.5 px-3 pb-3 pt-1">
        <Link href="/family/settings" aria-current={pathname === "/family/settings" ? "page" : undefined} className="lm-nav-link isolate">
          {pathname === "/family/settings" && <span aria-hidden className="lm-rail-pill" />}
          <span aria-hidden className="flex size-5 shrink-0 items-center justify-center"><Settings className="size-[1.0625rem]" /></span>
          <span className="min-w-0 flex-1 truncate">{t.nav.settings}</span>
        </Link>
        <button type="button" disabled={signingOut} aria-busy={signingOut} onClick={onSignOut} className="lm-signout group">
          <span aria-hidden className="lm-signout-icon">{signingOut ? <LogoSpinner size={16} /> : <LogOut className="size-4 rtl:-scale-x-100" />}</span>
          <span className="min-w-0 flex-1 truncate text-start">{t.signOut}</span>
        </button>
      </div>

      {/* The safety block stays pinned: SOS and the numbers to call are in view whatever the window height. */}
      <div className="lm-rail-footer sticky bottom-0 px-3 pb-4 pt-2">
        <div className="lm-rail-safety space-y-2 p-2.5">
          <p className="lm-rail-group !mt-0 !px-1">{t.shell.safety}</p>
          <SosButton wide onOpen={onSos} />
          <HelpNow className="w-full justify-center" />
        </div>
      </div>
    </aside>
    </>
  );
}

/** Small screens: brand, help, SOS and language stay at the top. */
function FamilyMobileTop({ onSos }: { onSos: () => void }) {
  return (
    <div className="lm-topbar flex items-center justify-between gap-2 px-4 py-3 sm:px-6 lg:hidden">
      <BrandLogo size="md" href="/family" />
      <div className="flex items-center gap-1.5">
        <HelpNow label="short" />
        <SosButton onOpen={onSos} />
        <LanguageSwitcher variant="menu" />
      </div>
    </div>
  );
}

/** Small screens: the same destinations as the rail, under the thumb. More than two children are reached from the overview. */
function FamilyTabBar({ pathname, meView, kids }: { pathname: string; meView: boolean; kids: ChildLink[] }) {
  const { t } = useFamilyCopy();
  const items: { href: string; label: string; on: boolean; icon?: LucideIcon; avatar?: string }[] = [
    { href: "/family", label: t.shell.overview, icon: LayoutDashboard, on: pathname === "/family" && !meView },
    ...kids.slice(0, 2).map((c) => ({ href: `/family/children/${c.childId}`, label: c.firstName ?? "", avatar: initialOf(c.firstName), on: pathname.startsWith(`/family/children/${c.childId}`) })),
    { href: "/family?view=me", label: t.nav.me, icon: UserRound, on: pathname === "/family" && meView },
    { href: "/family/settings", label: t.nav.settings, icon: Settings, on: pathname === "/family/settings" },
  ];
  return (
    <nav aria-label={t.nav.label} className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden print:hidden">
      <ul className="mx-auto flex max-w-xl">
        {items.map(({ href, label, on, icon: Icon, avatar }) => (
          <li key={href} className="min-w-0 flex-1">
            <Link href={href} aria-current={on ? "page" : undefined} className={cn("flex min-h-16 flex-col items-center justify-center gap-1 px-1 text-[0.6875rem] font-medium focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-teal-500", on ? "text-teal-800" : "text-ink-muted")}>
              <span aria-hidden className={cn("inline-flex h-7 min-w-12 items-center justify-center rounded-full transition-colors", on && "bg-teal-100")}>
                {Icon ? <Icon className="size-[1.125rem]" /> : <span className="text-sm font-semibold">{avatar}</span>}
              </span>
              <span className="max-w-full truncate" dir="auto">{label}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
