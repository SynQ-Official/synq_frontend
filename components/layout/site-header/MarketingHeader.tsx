"use client";

import { LayoutGroup, motion } from "framer-motion";
import { PrimaryLink } from "@/components/home/Links";
import { LocaleLink as Link } from "@/components/shared/LocaleLink";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { BrandLogo } from "@/components/shared/BrandLogo";
import { LanguageSwitcher } from "@/components/shared/LanguageSwitcher";
import { useLanguage } from "@/contexts/LanguageContext";
import { useAuthSession } from "@/hooks/useAuthSession";
import { ROUTES } from "@/lib/config/routes";
import { splitLangPrefix } from "@/lib/i18n/routing";
import { SPRING_SOFT } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { PRIMARY_LINKS, activeLinkId } from "./agents";
import { ConditionsMenu } from "./ConditionsMenu";
import { HelpNow } from "@/components/help/HelpNow";
import { HeaderShell } from "./HeaderShell";
import { MobileNavigation } from "./MobileNavigation";
import { ProductMenu } from "./ProductMenu";
import { UserMenu } from "./UserMenu";

export const NAV_ITEM =
  "relative inline-flex h-10 cursor-pointer items-center whitespace-nowrap rounded-full px-3 text-[0.9375rem] transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-500";

/** The gold thread of the home page, sliding under the current / hovered destination. */
function ActiveThread() {
  return (
    <motion.span
      layoutId="site-nav-thread"
      transition={SPRING_SOFT}
      aria-hidden
      className="absolute inset-x-3 bottom-0.5 h-0.5 rounded-full bg-gold"
    />
  );
}

/**
 * Public header: the Companions menu (Mira, Lumina, Clinical Hub), care paths, privacy and support, then "Need help now" and one way in.
 * Part of the page at the top, a quiet surface on scroll.
 */
export function MarketingHeader() {
  const pathname = usePathname();
  const { dictionary, siteLanguage } = useLanguage();
  const copy = dictionary.header;
  const [menuOpen, setMenuOpen] = useState(false);
  const [productOpen, setProductOpen] = useState(false);
  const [tracksOpen, setTracksOpen] = useState(false);
  const [userOpen, setUserOpen] = useState(false);
  const { signedIn, name } = useAuthSession();
  const [hovered, setHovered] = useState<string | null>(null);

  const activeId = activeLinkId(splitLangPrefix(pathname).path);
  // The thread follows the pointer, rests on the current page, and sits under "Companions" while its list is open.
  const threadId = productOpen ? "product" : (hovered ?? activeId);

  // The end of the header follows the visitor: their own menu when signed in, otherwise the way in (and "Create
  // account" for an adult with none). On an auth page, the other auth page: never a link to where they already are.
  const onSignIn = pathname === ROUTES.signIn;
  const onSignUp = pathname === ROUTES.signUp;
  const primary = onSignIn ? { href: ROUTES.signUp, label: dictionary.nav.signUp } : { href: ROUTES.signIn, label: dictionary.nav.signIn };
  const showSecondary = !onSignIn && !onSignUp;

  return (
    <HeaderShell
      position={pathname === ROUTES.home ? "fixed" : "sticky"}
      surface="sheet"
      solid={menuOpen || productOpen || tracksOpen || userOpen}
      innerClassName="grid grid-cols-[minmax(0,1fr)_auto] lg:grid-cols-[auto_minmax(0,1fr)_auto]"
    >
      {/* The mark still has a little air in its file: pull it out so it stands on the page's own edge. */}
      <BrandLogo size="md" className="-ms-1.5 justify-self-start" />

      <nav aria-label={dictionary.nav.mainNav} className="relative hidden justify-self-start lg:ms-3 lg:block xl:ms-5" onPointerLeave={() => setHovered(null)}>
        <LayoutGroup id="site-nav">
          <ul className="relative flex items-center gap-1">
            {PRIMARY_LINKS.map((link) => {
              const showThread = threadId === link.id;
              const tone = activeId === link.id || showThread ? "text-ink" : "text-ink-soft hover:text-ink";

              if (link.id === "product") {
                return (
                  <li key={link.id} onPointerEnter={() => setHovered(link.id)}>
                    <ProductMenu
                      triggerClassName={cn(NAV_ITEM, tone)}
                      indicator={showThread ? <ActiveThread /> : null}
                      current={activeId === link.id}
                      onOpenChange={setProductOpen}
                    />
                  </li>
                );
              }

              const current = activeId === link.id;
              if (!link.href) {
                return (
                  <li key={link.id} onPointerEnter={() => setHovered(link.id)}>
                    <ConditionsMenu
                      triggerClassName={cn(NAV_ITEM, tone)}
                      indicator={showThread ? <ActiveThread /> : null}
                      onOpenChange={setTracksOpen}
                    />
                  </li>
                );
              }

              return (
                <li key={link.id} onPointerEnter={() => setHovered(link.id)}>
                  <Link href={link.href} aria-current={current ? "page" : undefined} className={cn(NAV_ITEM, tone)}>
                    {showThread && <ActiveThread />}
                    <span className="relative">{copy.links[link.id]}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </LayoutGroup>
      </nav>

      <div className="flex shrink-0 items-center gap-1.5 justify-self-end whitespace-nowrap xl:gap-2.5">
        <LanguageSwitcher variant="menu" className="hidden text-sm text-ink-soft sm:inline-flex" />
        <HelpNow label="nav" className="max-sm:px-3.5 sm:border-transparent sm:bg-transparent sm:hover:border-transparent sm:hover:bg-teal-50" />
        {signedIn ? (
          <div className="hidden lg:block">
            <UserMenu name={name || dictionary.dashboard.navigation.overview} onOpenChange={setUserOpen} />
          </div>
        ) : (
          <>
            {/* French labels are longer, so the link waits for a wider screen. */}
            {showSecondary && (
              <Link
                href={ROUTES.signUp}
                className={cn(
                  "hidden min-h-11 items-center rounded-full px-2 text-sm text-ink-soft transition-colors duration-200 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-500",
                  siteLanguage === "fr" ? "2xl:inline-flex" : "xl:inline-flex",
                )}
              >
                <span className="home-link-line">{dictionary.nav.signUp}</span>
              </Link>
            )}
            {/* Phones and tablets: a compact way in beside the menu button. The narrowest phones find it in the menu. */}
            <Link
              href={primary.href}
              className="inline-flex h-11 shrink-0 items-center justify-center whitespace-nowrap rounded-full bg-ink px-4 text-[0.875rem] text-white transition-[background-color,transform] duration-300 ease-out-soft hover:bg-teal-800 active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-500 max-[23.5rem]:hidden sm:px-5 sm:text-[0.9375rem] lg:hidden"
            >
              {primary.label}
            </Link>
            <span className="hidden lg:inline-flex">
              <PrimaryLink href={primary.href}>{primary.label}</PrimaryLink>
            </span>
          </>
        )}
        <MobileNavigation activeId={activeId} open={menuOpen} onOpenChange={setMenuOpen} className="lg:hidden" />
      </div>
    </HeaderShell>
  );
}
