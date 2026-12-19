import { CLINICAL } from "@/config/clinical";
import { COUNTRY_ORDER, EMERGENCY_LINES, type EmergencyCountry, type EmergencyLine } from "@/config/emergency";
import type { SiteLang } from "@/lib/i18n/config";

/**
 * Copy for "Need help now" (header button, panel, /help) and the footer emergency banner.
 * Clarity, not alarm. Numbers come from config/emergency.ts. Interface Arabic is light Gulf register, gender-neutral.
 */
export type HelpCopy = {
  button: string;
  title: string;
  close: string;
  /** Before the number, on the call button. */
  call: string;
  countries: Record<EmergencyCountry, string>;
  lines: Record<EmergencyLine["labelKey"], string>;
  /** Short service name in the footer banner, for lines without an alias. */
  bannerService: Record<EmergencyLine["labelKey"], string>;
  /** Shown for a "24/7" line. */
  allDay: string;
  limit: string;
  /** Footer banner, before and after the call links. */
  bannerLead: string;
  bannerLimit: string;
  seoTitle: string;
  seoDescription: string;
  backHome: string;
};

const en: HelpCopy = {
  button: "Need help now",
  title: "Need help now?",
  close: "Close",
  call: "Call",
  countries: { TN: "Tunisia" },
  lines: {
    samu: "SAMU, emergency medical service",
  },
  bannerService: { samu: "SAMU" },
  allDay: "24/7",
  limit: "SynQ cannot respond to emergencies. If you can, tell someone near you.",
  bannerLead: "In danger right now?",
  bannerLimit: "SynQ cannot respond to emergencies.",
  seoTitle: "Emergency numbers in Tunisia",
  seoDescription: "Emergency phone number in Tunisia. Call them now if you need urgent help. SynQ cannot respond to emergencies.",
  backHome: "Back to home",
};

const ar: HelpCopy = {
  button: "تحتاج مساعدة الآن",
  title: "تحتاج مساعدة الآن؟",
  close: "إغلاق",
  call: "اتصل بـ",
  countries: { TN: "تونس" },
  lines: {
    samu: "SAMU، الإسعاف الطبي",
  },
  bannerService: { samu: "SAMU" },
  allDay: "على مدار الساعة",
  limit: "لا تستطيع SynQ الاستجابة لحالات الطوارئ. إن أمكن، أخبر شخصاً قريباً منك.",
  bannerLead: "في خطر الآن؟",
  bannerLimit: "لا تستطيع SynQ الاستجابة لحالات الطوارئ.",
  seoTitle: "أرقام الطوارئ في تونس",
  seoDescription: "رقم الطوارئ في تونس. اتصل بها الآن إذا احتجت مساعدة عاجلة. لا تستطيع SynQ الاستجابة لحالات الطوارئ.",
  backHome: "العودة إلى الرئيسية",
};

const fr: HelpCopy = {
  button: "Besoin d'aide maintenant",
  title: "Besoin d'aide maintenant\u00A0?",
  close: "Fermer",
  call: "Appeler le",
  countries: { TN: "Tunisie" },
  lines: {
    samu: "SAMU, service médical d'urgence",
  },
  bannerService: { samu: "SAMU" },
  allDay: "24\u00A0h/24, 7\u00A0j/7",
  limit: "SynQ ne peut pas répondre aux urgences. Si vous le pouvez, parlez-en à une personne près de vous.",
  bannerLead: "En danger en ce moment\u00A0?",
  bannerLimit: "SynQ ne peut pas répondre aux urgences.",
  seoTitle: "Numéros d'urgence en Tunisie",
  seoDescription: "Numéro d'urgence en Tunisie. Appelez-les en cas de besoin urgent. SynQ ne peut pas répondre aux urgences.",
  backHome: "Retour à l'accueil",
};

export const helpCopy: Record<SiteLang, HelpCopy> = { en, ar, fr };

/** Optional FAQ clauses: rendered only once config/clinical.ts holds a confirmed value. */
const CLINICAL_CLAUSES = {
  en: { sla: ", who must respond within {hours} hours", cover: " If they don't, a covering clinician is alerted." },
  ar: { sla: "، وعليه أن يستجيب خلال {hours} ساعة", cover: " وإن لم يستجب، يُنبَّه مختص مناوب." },
  fr: { sla: ", qui doit répondre sous {hours} heures", cover: " S'il ne répond pas, un clinicien remplaçant est alerté." },
} as const;

/**
 * Fills a support answer's `{numbers}`, `{sla}` and `{cover}` from config/emergency.ts and config/clinical.ts.
 * A clinical promise that is not confirmed (null) is left out, never guessed.
 */
export function fillHelpAnswer(text: string, language: SiteLang): string {
  const copy = helpCopy[language];
  const or = language === "ar" ? " أو " : language === "fr" ? " ou " : " or ";
  // Arabic: isolate each number (LRI…PDI) so digit groups such as "800 725462" cannot reorder inside right-to-left text.
  const isolate = (display: string) => (language === "ar" ? `\u2066${display}\u2069` : display);
  const numbers = COUNTRY_ORDER[language]
    .flatMap((country) => EMERGENCY_LINES.filter((line) => line.country === country && line.inBanner))
    .map((line) => `${isolate(line.display)} (${copy.countries[line.country]}, ${copy.bannerService[line.labelKey]})`);
  const list = numbers.length > 1 ? `${numbers.slice(0, -1).join(", ")}${or}${numbers[numbers.length - 1]}` : numbers.join("");
  const clauses = CLINICAL_CLAUSES[language];
  return text
    .replace("{numbers}", list)
    .replace("{sla}", CLINICAL.alertResponseSlaHours === null ? "" : clauses.sla.replace("{hours}", String(CLINICAL.alertResponseSlaHours)))
    .replace("{cover}", CLINICAL.coveringClinicianEnabled ? clauses.cover : "");
}
