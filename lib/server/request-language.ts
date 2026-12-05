import { cookies, headers } from "next/headers";
import { LANGUAGE_STORAGE_KEY, LEGACY_LANGUAGE_STORAGE_KEY, normalizeLanguage, normalizeSiteLanguage, type Lang, type SiteLang } from "@/lib/i18n/config";
import { LANG_HEADER } from "@/lib/i18n/routing";

/** The language fixed by a localized URL (set by proxy.ts), or null on app routes that follow the cookie. */
export async function routeLanguage(): Promise<SiteLang | null> {
  const value = (await headers()).get(LANG_HEADER);
  return value ? normalizeSiteLanguage(value) : null;
}

/** App language of this request: the URL's on public pages, else the visitor's cookie (legacy name until it is rewritten). French reads as English. */
export async function requestLanguage(): Promise<Lang> {
  const jar = await cookies();
  return normalizeLanguage((await routeLanguage()) ?? jar.get(LANGUAGE_STORAGE_KEY)?.value ?? jar.get(LEGACY_LANGUAGE_STORAGE_KEY)?.value);
}

/** The saved choice as is (French included), for the client's first render: the provider shows French only where a page offers it. */
export async function requestSavedLanguage(): Promise<SiteLang> {
  const jar = await cookies();
  return normalizeSiteLanguage((await routeLanguage()) ?? jar.get(LANGUAGE_STORAGE_KEY)?.value ?? jar.get(LEGACY_LANGUAGE_STORAGE_KEY)?.value);
}

/** Language a public page renders in: its URL's, French included. Off public pages, the app language. */
export async function requestSiteLanguage(): Promise<SiteLang> {
  return (await routeLanguage()) ?? (await requestLanguage());
}
