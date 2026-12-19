import type { SiteLang } from "@/lib/i18n/config";

/**
 * Copy for the home page's trust section: what SynQ is not, and who stays in charge. Every claim here is one the
 * product already meets; the full trust detail lives on /privacy.
 */

export type HealthcareCopy = {
  /** Short label for the section rail. */
  rail: string;
  eyebrow: string;
  titleA: string;
  titleB: string;
  intro: string;
  /** The intro's three limits as short tags, in the same order: diagnosis, appointments, emergencies. */
  limits: readonly [string, string, string];
  link: string;
};

const en: HealthcareCopy = {
  rail: "Trust",
  eyebrow: "Trust",
  titleA: "Your clinician",
  titleB: "stays in charge.",
  intro: "SynQ does not diagnose, does not replace appointments and is not an emergency service.",
  limits: ["No diagnosis", "No replacement for appointments", "Not an emergency service"],
  link: "Read how we protect patient information",
};

const ar: HealthcareCopy = {
  rail: "الثقة",
  eyebrow: "الثقة",
  titleA: "أخصائيك",
  titleB: "يبقى صاحب القرار.",
  intro: "لا تقدّم SynQ تشخيصاً، ولا تعوّض الاستشارة الطبية، وليست خدمة طوارئ.",
  limits: ["لا تشخيص", "لا تعوّض الاستشارة", "ليست خدمة طوارئ"],
  link: "اقرأ كيف نحمي معلومات المرضى",
};

const fr: HealthcareCopy = {
  rail: "Confiance",
  eyebrow: "Confiance",
  titleA: "Votre clinicien",
  titleB: "garde la main.",
  intro: "SynQ ne pose pas de diagnostic, ne remplace pas la consultation et n'est pas un service d'urgence.",
  limits: ["Pas de diagnostic", "Ne remplace pas la consultation", "Pas un service d'urgence"],
  link: "Découvrir comment nous protégeons les informations des patients",
};

export const healthcareCopy: Record<SiteLang, HealthcareCopy> = { en, ar, fr };
