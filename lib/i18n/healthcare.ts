import type { SiteLang } from "@/lib/i18n/config";

/**
 * Copy for the home page's section for clinicians and health authorities: who decides, how patient information is
 * governed, and what happens with a serious case, one line each. The full trust pillars live on /privacy.
 * `ar` is typed against the same shape as `en`. Every claim describes behaviour that exists in the product; AI guides
 * and flags, a licensed professional decides.
 */

type Pair = readonly [title: string, line: string];

export type HealthcareCopy = {
  /** Short label for the section rail. */
  rail: string;
  eyebrow: string;
  titleA: string;
  titleB: string;
  intro: string;
  /** In charge, governed, escalated: in the order of `ICONS` in HealthcareSection. */
  pillars: readonly [Pair, Pair, Pair];
  link: string;
};

const en: HealthcareCopy = {
  rail: "For clinicians",
  eyebrow: "For clinicians and health authorities",
  titleA: "AI guides and flags.",
  titleB: "The professional decides.",
  intro: "SynQ reports and alerts are designed to be reviewed by a professional.",
  pillars: [
    ["Clinicians stay in charge", "Weekly and monthly reports, each to be reviewed and acknowledged. Every diagnostic and treatment decision stays with the professional."],
    ["Sharing by consent", "Patients choose what to share, category by category. Every access by clinicians and administrators is logged."],
    ["Urgent cases reach a person", "Safety checks run on what you log. For a patient connected to a clinician, an urgent signal alerts that clinician. SynQ is not an emergency service."],
  ],
  link: "Read how we protect patient information",
};

const ar: HealthcareCopy = {
  rail: "للمختصين",
  eyebrow: "للمختصين والجهات الصحية",
  titleA: "الذكاء الاصطناعي يوجّه وينبّه.",
  titleB: "والمختص هو من يقرّر.",
  intro: "تقارير SynQ وتنبيهاتها مصمَّمة ليراجعها مختص.",
  pillars: [
    ["المختص صاحب القرار", "تقارير أسبوعية وشهرية مُعدّة ليراجعها المختص ويقرّ بالاطلاع عليها. ويبقى كل قرار تشخيصي أو علاجي بيده."],
    ["المشاركة بموافقة المريض", "يختار المريض ما يشاركه، فئةً بفئة. ويُسجَّل كل اطّلاع من المختصين والمسؤولين."],
    ["الحالة العاجلة تصل إلى إنسان", "فحوص السلامة تعمل على ما تسجّله. وللمريض المرتبط بمختص، تنبّه الإشارة العاجلة ذلك المختص. وSynQ ليست خدمة طوارئ."],
  ],
  link: "اقرأ كيف نحمي معلومات المرضى",
};

const fr: HealthcareCopy = {
  rail: "Pour les cliniciens",
  eyebrow: "Pour les cliniciens et les autorités de santé",
  titleA: "L'IA guide et signale.",
  titleB: "Le professionnel décide.",
  intro: "Les rapports et alertes de SynQ sont conçus pour être examinés par un professionnel.",
  pillars: [
    ["Les cliniciens gardent la main", "Des rapports hebdomadaires et mensuels, à examiner et à accuser réception. Chaque décision de diagnostic et de traitement reste celle du professionnel."],
    ["Un partage fondé sur le consentement", "Les patients choisissent ce qu'ils partagent, catégorie par catégorie. Chaque accès des cliniciens et des administrateurs est consigné."],
    ["Les cas urgents atteignent une personne", "Des contrôles de sécurité s'appliquent à ce que vous consignez. Pour un patient relié à un clinicien, un signal urgent alerte ce clinicien. SynQ n'est pas un service d'urgence."],
  ],
  link: "Découvrir comment nous protégeons les informations des patients",
};

export const healthcareCopy: Record<SiteLang, HealthcareCopy> = { en, ar, fr };
