/**
 * Emergency and crisis numbers shown on every page (footer banner, "Need help now" panel, /help, support FAQ).
 * The one place these numbers live: no component may write a number by hand.
 *
 * SynQ serves Tunisia only for now. Every entry names its public source and the date it was last checked.
 * 197 (Tunisian police) is NOT a crisis line and must never appear here (see lib/emergency.test.ts).
 */

import type { SiteLang } from "@/lib/i18n/config";

export type EmergencyCountry = "TN";

export type EmergencyLine = {
  id: "tn-samu";
  country: EmergencyCountry;
  /** Who answers, in English, as the source names it. The shown label comes from `labelKey`. */
  service: string;
  /** Digits as people dial them, grouped for reading. Always rendered left-to-right. */
  display: string;
  /** Memorable alias printed by the source, when it has one. */
  alias?: string;
  telHref: `tel:${string}`;
  /** "24/7", or opening hours in 24-hour local time. */
  hours: string;
  /** Key in lib/i18n/help.ts `lines`. */
  labelKey: "samu";
  /** Lines in the one-sentence footer banner; the others appear in the panel and on /help only. */
  inBanner: boolean;
  sourceUrl: string;
  /** YYYY-MM-DD. */
  lastVerified: string;
};

export const EMERGENCY_LINES: readonly EmergencyLine[] = [
  {
    id: "tn-samu",
    country: "TN",
    service: "SAMU (emergency medical service)",
    display: "190",
    telHref: "tel:190",
    hours: "24/7",
    labelKey: "samu",
    inBanner: true,
    sourceUrl: "https://www.gov.uk/foreign-travel-advice/tunisia/safety-and-security",
    lastVerified: "2026-11-20",
  },
];

/** Country order by interface language. Never by IP geolocation: a person in crisis must not be routed by a guess. */
export const COUNTRY_ORDER: Record<SiteLang, readonly EmergencyCountry[]> = {
  en: ["TN"],
  ar: ["TN"],
  fr: ["TN"],
};

export function linesByCountry(language: SiteLang) {
  return COUNTRY_ORDER[language].map((country) => ({ country, lines: EMERGENCY_LINES.filter((line) => line.country === country) }));
}
