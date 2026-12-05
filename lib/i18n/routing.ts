import { ROUTES } from "@/lib/config/routes";
import { CONDITION_SLUGS } from "@/lib/config/conditions";
import type { SiteLang } from "@/lib/i18n/config";

/**
 * Public pages that exist in both languages on their own URL: English at the root, Arabic under /ar. Signed-in app
 * routes stay unprefixed and follow the language cookie. Client-safe (no server imports).
 */
export const LOCALIZED_PATHS: readonly string[] = [
  ROUTES.home,
  ROUTES.mira,
  ROUTES.lumina,
  ROUTES.psy,
  ROUTES.tracks,
  ...CONDITION_SLUGS.map((slug) => `${ROUTES.tracks}/${slug}`),
  ROUTES.privacy,
  ROUTES.help,
  ROUTES.invite,
  ROUTES.clinicAccess,
  ROUTES.support,
  ROUTES.familyRegister,
];

/**
 * Public pages that also exist in French, under /fr: the static pages only. The forms behind invite, clinic access,
 * support and family registration talk to the API and stay English/Arabic for now.
 */
export const FR_PATHS: readonly string[] = [
  ROUTES.home,
  ROUTES.mira,
  ROUTES.lumina,
  ROUTES.psy,
  ROUTES.tracks,
  ...CONDITION_SLUGS.map((slug) => `${ROUTES.tracks}/${slug}`),
  ROUTES.privacy,
  ROUTES.help,
];

/** Unprefixed pages that also show French when the saved choice is French: the sign-in and account screens. They follow the cookie, like the app, so they have no /fr URL. */
export const FR_AUTH_PATHS: readonly string[] = [ROUTES.signIn, ROUTES.signUp, ROUTES.forgotPassword, ROUTES.resetPassword, ROUTES.verifyEmail, ROUTES.changePassword, ROUTES.adultConsent];

/** Request header the proxy sets on a localized page: the URL decides its language, not the cookie. */
export const LANG_HEADER = "x-synq-lang";

export const AR_PREFIX = "/ar";
export const FR_PREFIX = "/fr";
const PREFIXES = [["ar", AR_PREFIX], ["fr", FR_PREFIX]] as const;

export function isLocalizedPath(path: string) {
  return LOCALIZED_PATHS.includes(path);
}

/** Whether a public page exists in this language (English: every localized page). */
export function hasTwin(path: string, lang: SiteLang) {
  return lang === "fr" ? FR_PATHS.includes(path) : isLocalizedPath(path);
}

/** Whether this page can show French: a /fr public page, or an account screen. */
export function offersFrench(path: string) {
  return hasTwin(path, "fr") || FR_AUTH_PATHS.includes(path);
}

/** `/mira` → `/ar/mira` in Arabic, `/fr/mira` in French; `/` → `/ar`. Paths without that language are returned unchanged. */
export function localizedPath(path: string, lang: SiteLang) {
  if (lang === "en" || !hasTwin(path, lang)) return path;
  const prefix = lang === "ar" ? AR_PREFIX : FR_PREFIX;
  return path === "/" ? prefix : `${prefix}${path}`;
}

/** `/ar/mira` → { lang: "ar", path: "/mira" }; `/fr` → { lang: "fr", path: "/" }; `/mira` → { lang: "en", path: "/mira" }. */
export function splitLangPrefix(pathname: string): { lang: SiteLang; path: string } {
  for (const [lang, prefix] of PREFIXES) {
    if (pathname === prefix || pathname.startsWith(`${prefix}/`)) return { lang, path: pathname.slice(prefix.length) || "/" };
  }
  return { lang: "en", path: pathname };
}

/** `localizedPath` for a link target that may carry `?query` or `#hash`: `/mira#flow` → `/ar/mira#flow`. */
export function localizedHref(href: string, lang: SiteLang) {
  if (lang === "en" || !href.startsWith("/")) return href;
  const cut = href.search(/[?#]/);
  const path = cut === -1 ? href : href.slice(0, cut);
  return localizedPath(path, lang) + (cut === -1 ? "" : href.slice(cut));
}

/**
 * Whether an English public URL should send a visitor who reads in Arabic or French (cookie) to its twin. The URL decides on
 * a deep link opened directly (shared, searched, typed): it stays English. Only the home page follows the saved choice,
 * and a link followed from inside the site keeps the language of the page it came from: Arabic pages and the app
 * (whose language is the cookie). A link from an English public page stays English.
 */
export function followsSavedLanguage(path: string, referer: string | null, origin: string) {
  if (path === "/") return true;
  if (!referer) return false;
  let from: URL;
  try {
    from = new URL(referer);
  } catch {
    return false;
  }
  if (from.origin !== origin) return false;
  const source = splitLangPrefix(from.pathname);
  // From a page to its own English twin is the language switch itself (also when Forward replays it), never a link.
  if (source.lang !== "en" && source.path === path) return false;
  return source.lang !== "en" || !isLocalizedPath(from.pathname);
}
