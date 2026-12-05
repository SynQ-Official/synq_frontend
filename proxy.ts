import { NextResponse, type NextRequest } from "next/server";
import { FAMILY_HINT_COOKIE, LEGACY_SESSION_HINT_COOKIE, SESSION_HINT_COOKIE } from "@/lib/server/session-cookie";
import { ROUTES } from "@/lib/config/routes";
import { signInHref } from "@/lib/config/auth-role";
import { LANGUAGE_STORAGE_KEY, LEGACY_LANGUAGE_STORAGE_KEY, type SiteLang } from "@/lib/i18n/config";
import { LANG_HEADER, followsSavedLanguage, hasTwin, isLocalizedPath, localizedPath, splitLangPrefix } from "@/lib/i18n/routing";

/** The parent portal's public pages: registration, password reset and e-mail verification (and the legacy sign-in alias, which only redirects). */
const FAMILY_PUBLIC = /^\/family\/(?:register|sign-in|forgot-password|reset-password|verify-email)(?:\/|$)/;

const LANGUAGE_COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

/** Serve a localized page with its language fixed by the URL (read by lib/server/request-language.ts). */
function withLanguage(request: NextRequest, lang: SiteLang, rewriteTo?: URL) {
  const headers = new Headers(request.headers);
  headers.set(LANG_HEADER, lang);
  const response = rewriteTo ? NextResponse.rewrite(rewriteTo, { request: { headers } }) : NextResponse.next({ request: { headers } });
  // legacy: the pre-rename language cookie is expired as soon as the visitor is on a page that sets the new one (remove after 2026-12-22)
  if (request.cookies.has(LEGACY_LANGUAGE_STORAGE_KEY)) response.cookies.set(LEGACY_LANGUAGE_STORAGE_KEY, "", { path: "/", maxAge: 0 });
  return response;
}

/** A first visit with no saved choice: a browser that prefers French gets the French home page (Arabic keeps English here, as before). */
function prefersFrench(request: NextRequest) {
  const first = request.headers.get("accept-language")?.split(",")[0]?.trim().toLowerCase() ?? "";
  return first === "fr" || first.startsWith("fr-");
}

/**
 * Public pages: English at the root, Arabic under /ar, French under /fr for the static pages (one URL per language, for
 * hreflang). A visitor who reads in another language (cookie) is sent to the twin of the home page, and of a page reached
 * from inside the site in that language; an English deep link opened directly stays English (see `followsSavedLanguage`).
 * Crawlers carry no cookie, so they see every version.
 */
function localize(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const { lang, path } = splitLangPrefix(pathname);
  if (lang !== "en") {
    // /ar/dashboard, /fr/invite and friends have no URL in that language: the app follows the cookie instead.
    if (!hasTwin(path, lang)) return NextResponse.redirect(new URL(path + search, request.url));
    const response = withLanguage(request, lang, new URL(path + search, request.url));
    response.cookies.set(LANGUAGE_STORAGE_KEY, lang, { path: "/", maxAge: LANGUAGE_COOKIE_MAX_AGE, sameSite: "lax" });
    return response;
  }
  // legacy: fall back to the pre-rename cookie until the visitor has a synq one (remove after 2026-12-22)
  const cookie = (request.cookies.get(LANGUAGE_STORAGE_KEY) ?? request.cookies.get(LEGACY_LANGUAGE_STORAGE_KEY))?.value;
  const saved: SiteLang = cookie === "ar" || cookie === "fr" ? cookie : cookie === undefined && path === "/" && prefersFrench(request) ? "fr" : "en";
  if (saved !== "en" && hasTwin(path, saved) && followsSavedLanguage(path, request.headers.get("referer"), request.nextUrl.origin)) {
    return NextResponse.redirect(new URL(localizedPath(path, saved) + search, request.url));
  }
  const response = withLanguage(request, "en");
  // The reader is on an English page now: like /ar and /fr do, the app and the next visit follow it.
  if (cookie !== undefined && saved !== "en" && hasTwin(path, saved)) response.cookies.set(LANGUAGE_STORAGE_KEY, "en", { path: "/", maxAge: LANGUAGE_COOKIE_MAX_AGE, sameSite: "lax" });
  return response;
}

/**
 * Each area has its own session hint cookie, so a patient session never opens the parent portal and the reverse:
 * `/dashboard` and `/welcome` need the patient's, `/family` the parent's. Without it the visitor is sent to the one
 * sign-in page with the matching role before anything renders. Presence only — a stale hint still goes through the
 * client gate and the API, which decide.
 */
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  if (splitLangPrefix(pathname).lang !== "en" || isLocalizedPath(pathname)) return localize(request);
  if (pathname.startsWith("/family")) {
    if (FAMILY_PUBLIC.test(pathname) || request.cookies.has(FAMILY_HINT_COOKIE)) return NextResponse.next();
    return NextResponse.redirect(new URL(signInHref("parent", pathname + search), request.url));
  }
  if (request.cookies.has(SESSION_HINT_COOKIE) || request.cookies.has(LEGACY_SESSION_HINT_COOKIE)) return NextResponse.next();
  const target = pathname.startsWith(ROUTES.dashboard) ? pathname + search : ROUTES.dashboard;
  const url = new URL(signInHref("patient", target), request.url);
  url.searchParams.set("from", "lumina");
  return NextResponse.redirect(url);
}

// Next needs literal matchers: keep the public list in sync with LOCALIZED_PATHS (lib/i18n/routing.ts, tested).
export const config = {
  matcher: [
    "/dashboard/:path*",
    "/welcome",
    "/family/:path*",
    "/ar",
    "/ar/:path*",
    "/fr",
    "/fr/:path*",
    "/",
    "/mira",
    "/lumina",
    "/clinician",
    "/care-paths",
    "/care-paths/adhd",
    "/care-paths/bipolar-disorder",
    "/care-paths/psychosis",
    "/privacy",
    "/help",
    "/invite",
    "/clinic-access",
    "/support",
    "/family/register",
  ],
};
