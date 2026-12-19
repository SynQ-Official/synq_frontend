/**
 * Facts the Privacy Policy & Terms of Use page renders. A `null` fact is left out of the page: never a placeholder, never a guess.
 * Text facts are written once per interface language.
 */
import type { SiteLang } from "@/lib/i18n/config";

export type Localized = Record<SiteLang, string>;

export type RetentionPeriod = { category: "account" | "checkins" | "journal" | "orientation" | "clinicianNotes" | "accessLogs"; period: Localized | null };

export type LegalConfig = {
  controllerName: Localized | null;
  controllerAddress: Localized | null;
  privacyEmail: string | null;
  dpoContact: string | null;
  /** Country where personal data is stored. Left out of the page until SynQ chooses to publish it. */
  hostingCountry: string | null;
  hostingProvider: string | null;
  retentionPeriods: readonly RetentionPeriod[];
  /** Companies whose AI services process text people write in SynQ. */
  aiSubprocessors: readonly string[] | null;
  /** Shown on the page only once this is set: a wrong answer either way would mislead. */
  journalsUsedForModelTraining: boolean | null;
  governingLaw: Localized | null;
  /** Version of the text people consent to at sign-up, e.g. "2026-12". */
  version: string | null;
  /** YYYY-MM-DD. */
  lastUpdated: string | null;
};

const SYNQ: Localized = { en: "SynQ", ar: "SynQ", fr: "SynQ" };
const ACTIVE_PLUS_12: Localized = {
  en: "While your account is active, then 12 months after it is closed",
  ar: "طوال فترة نشاط الحساب، ثم 12 شهراً بعد إغلاقه",
  fr: "Tant que votre compte est actif, puis 12 mois après sa fermeture",
};

export const LEGAL: LegalConfig = {
  controllerName: SYNQ,
  controllerAddress: { en: "Tunisia", ar: "تونس", fr: "Tunisie" },
  privacyEmail: "contact@synqae.com",
  dpoContact: null,
  hostingCountry: null,
  hostingProvider: null,
  retentionPeriods: [
    { category: "account", period: ACTIVE_PLUS_12 },
    { category: "checkins", period: ACTIVE_PLUS_12 },
    { category: "journal", period: ACTIVE_PLUS_12 },
    { category: "orientation", period: ACTIVE_PLUS_12 },
    { category: "clinicianNotes", period: ACTIVE_PLUS_12 },
    { category: "accessLogs", period: { en: "12 months", ar: "12 شهراً", fr: "12 mois" } },
  ],
  aiSubprocessors: null,
  journalsUsedForModelTraining: null,
  governingLaw: { en: "Tunisian law", ar: "القانون التونسي", fr: "Droit tunisien" },
  version: "2026-12",
  lastUpdated: "2026-12-18",
};
