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
  countries: Record<EmergencyCountry, string>;
  regions: Record<NonNullable<EmergencyLine["region"]>, string>;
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
  countries: { AE: "UAE", TN: "Tunisia" },
  regions: { "abu-dhabi": "Abu Dhabi" },
  lines: {
    ambulance: "Ambulance",
    sakina: "SAKINA, psychological support",
    hope: "HOPE, national psychological support line",
    samu: "SAMU, emergency medical service",
  },
  bannerService: { ambulance: "Ambulance", sakina: "SAKINA", hope: "HOPE", samu: "SAMU" },
  allDay: "24/7",
  limit: "SynQ cannot respond to emergencies. If you can, tell someone near you.",
  bannerLead: "In danger right now?",
  bannerLimit: "SynQ cannot respond to emergencies.",
  seoTitle: "Mental health crisis numbers: UAE and Tunisia",
  seoDescription: "Emergency and psychological support phone numbers in the UAE and Tunisia. Call them now if you need urgent help. SynQ cannot respond to emergencies.",
  backHome: "Back to home",
};

const ar: HelpCopy = {
  button: "تحتاج مساعدة الآن",
  title: "تحتاج مساعدة الآن؟",
  close: "إغلاق",
  countries: { AE: "الإمارات", TN: "تونس" },
  regions: { "abu-dhabi": "أبوظبي" },
  lines: {
    ambulance: "الإسعاف",
    sakina: "SAKINA (سكينة)، للدعم النفسي",
    hope: "HOPE، الخط الوطني للدعم النفسي",
    samu: "SAMU، الإسعاف الطبي",
  },
  bannerService: { ambulance: "الإسعاف", sakina: "SAKINA", hope: "HOPE", samu: "SAMU" },
  allDay: "على مدار الساعة",
  limit: "لا تستطيع SynQ الاستجابة لحالات الطوارئ. إن أمكن، أخبر شخصاً قريباً منك.",
  bannerLead: "في خطر الآن؟",
  bannerLimit: "لا تستطيع SynQ الاستجابة لحالات الطوارئ.",
  seoTitle: "أرقام أزمات الصحة النفسية: الإمارات وتونس",
  seoDescription: "أرقام الطوارئ والدعم النفسي في الإمارات وتونس. اتصل بها الآن إذا احتجت مساعدة عاجلة. لا تستطيع SynQ الاستجابة لحالات الطوارئ.",
  backHome: "العودة إلى الرئيسية",
};

const fr: HelpCopy = {
  button: "Besoin d'aide maintenant",
  title: "Besoin d'aide maintenant\u00A0?",
  close: "Fermer",
  countries: { AE: "Émirats arabes unis", TN: "Tunisie" },
  regions: { "abu-dhabi": "Abou Dhabi" },
  lines: {
    ambulance: "Ambulance",
    sakina: "SAKINA, soutien psychologique",
    hope: "HOPE, ligne nationale de soutien psychologique",
    samu: "SAMU, service médical d'urgence",
  },
  bannerService: { ambulance: "Ambulance", sakina: "SAKINA", hope: "HOPE", samu: "SAMU" },
  allDay: "24\u00A0h/24, 7\u00A0j/7",
  limit: "SynQ ne peut pas répondre aux urgences. Si vous le pouvez, parlez-en à une personne près de vous.",
  bannerLead: "En danger en ce moment\u00A0?",
  bannerLimit: "SynQ ne peut pas répondre aux urgences.",
  seoTitle: "Numéros de crise en santé mentale\u00A0: Émirats et Tunisie",
  seoDescription: "Numéros d'urgence et de soutien psychologique aux Émirats arabes unis et en Tunisie. Appelez-les maintenant en cas de besoin urgent. SynQ ne peut pas répondre aux urgences.",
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
    .map((line) => `${isolate(line.display)} (${line.region ? copy.regions[line.region] : copy.countries[line.country]}, ${copy.bannerService[line.labelKey]})`);
  const list = numbers.length > 1 ? `${numbers.slice(0, -1).join(", ")}${or}${numbers[numbers.length - 1]}` : numbers.join("");
  const clauses = CLINICAL_CLAUSES[language];
  return text
    .replace("{numbers}", list)
    .replace("{sla}", CLINICAL.alertResponseSlaHours === null ? "" : clauses.sla.replace("{hours}", String(CLINICAL.alertResponseSlaHours)))
    .replace("{cover}", CLINICAL.coveringClinicianEnabled ? clauses.cover : "");
}
