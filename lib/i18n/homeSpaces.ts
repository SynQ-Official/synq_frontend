import type { SiteLang } from "@/lib/i18n/config";

/**
 * Copy for the home page's three spaces (parents, adults, clinicians), the FAQ, and their rail labels.
 * `{tn}` in FAQ answers are placeholders for the emergency numbers: components fill them from
 * config/emergency.ts, so no number is ever written here.
 */

type NamedLine = readonly [name: string, line: string];

export type HomeSpacesCopy = {
  parents: {
    /** Short label for the section rail. */
    rail: string;
    eyebrow: string;
    titleA: string;
    titleB: string;
    intro: string;
    steps: readonly [string, string, string];
    note: string;
    cta: string;
  };
  adults: {
    rail: string;
    eyebrow: string;
    titleA: string;
    titleB: string;
    intro: string;
    /** Mira, Lumina, Spark, your data: in that order. */
    items: readonly [NamedLine, NamedLine, NamedLine, NamedLine];
    cta: string;
    more: string;
  };
  clinicians: {
    rail: string;
    eyebrow: string;
    titleA: string;
    titleB: string;
    intro: string;
    items: readonly [string, string, string, string, string, string];
    principle: string;
    cta: string;
    more: string;
  };
  faq: {
    rail: string;
    eyebrow: string;
    titleA: string;
    titleB: string;
    items: readonly [question: string, answer: string][];
  };
};

const en: HomeSpacesCopy = {
  parents: {
    rail: "Parents",
    eyebrow: "Parent Hub",
    titleA: "Follow your child's care,",
    titleB: "with their clinician.",
    intro: "Day-to-day follow-up, supervised by your child's clinician.",
    steps: [
      "Create your parent account.",
      "Ask to link your child by naming their clinician.",
      "The clinician approves the link and decides what you can see.",
    ],
    note: "Nothing about your child is shared until their clinician approves it.",
    cta: "Create a parent account",
  },
  adults: {
    rail: "Adults",
    eyebrow: "Adult Hub",
    titleA: "Mira guides you,",
    titleB: "Lumina stays with you.",
    intro: "For adults living with ADHD, bipolar disorder or psychosis.",
    items: [
      ["Mira", "an orientation questionnaire at the start. It is not a diagnosis."],
      ["Lumina", "a quick daily check-in and a private journal."],
      ["Spark", "your daily organiser, for ADHD."],
      ["Your data", "you choose what your clinician sees."],
    ],
    cta: "Start with Mira",
    more: "Explore the care paths",
  },
  clinicians: {
    rail: "Clinicians",
    eyebrow: "Clinician Hub",
    titleA: "See what changed",
    titleB: "since the last visit.",
    intro: "Only what your patient chose to share.",
    items: [
      "Patient requests to accept or decline",
      "Clinical alerts",
      "Patient profiles",
      "Sessions and coverage",
      "Monthly reports",
      "Structured notes",
    ],
    principle: "SynQ supports your judgment and never replaces it.",
    cta: "Apply for clinician access",
    more: "See the clinician workspace",
  },
  faq: {
    rail: "FAQ",
    eyebrow: "FAQ",
    titleA: "Frequently asked",
    titleB: "questions.",
    items: [
      ["Does SynQ replace my psychiatrist?", "No. It supports care between appointments."],
      ["Does SynQ diagnose?", "No. The questionnaire helps orient you."],
      ["What if it is an emergency?", "Do not wait for SynQ. In Tunisia, call {tn}."],
    ],
  },
};

const ar: HomeSpacesCopy = {
  parents: {
    rail: "الأولياء",
    eyebrow: "فضاء الأولياء",
    titleA: "تابع طفلك،",
    titleB: "بإشراف أخصائيه.",
    intro: "متابعة يومية بإشراف أخصائي طفلك.",
    steps: ["أنشئ حساب ولي.", "اطلب ربط حسابك بطفلك بذكر اسم أخصائيه.", "يوافق الأخصائي على الربط ويحدد ما يمكنك الاطلاع عليه."],
    note: "لا تتم مشاركة أي معلومة عن طفلك قبل موافقة أخصائيه.",
    cta: "إنشاء حساب ولي",
  },
  adults: {
    rail: "الراشدون",
    eyebrow: "فضاء الراشدين",
    titleA: "Mira توجّهك،",
    titleB: "وLumina ترافقك.",
    intro: "للراشدين الذين يعيشون مع اضطراب فرط الحركة ونقص الانتباه أو الاضطراب ثنائي القطب أو الذهان.",
    items: [
      ["Mira", "استبيان توجيهي في البداية، وليس تشخيصاً."],
      ["Lumina", "متابعة يومية سريعة ومذكرة خاصة."],
      ["Spark", "منظّم يومك، لاضطراب فرط الحركة ونقص الانتباه."],
      ["بياناتك", "أنت تختار ما يطّلع عليه أخصائيك."],
    ],
    cta: "ابدأ مع Mira",
    more: "اكتشف مسارات الرعاية",
  },
  clinicians: {
    rail: "الأخصائيون",
    eyebrow: "فضاء الأخصائيين",
    titleA: "اطّلع على ما تغيّر",
    titleB: "منذ الزيارة الأخيرة.",
    intro: "فقط ما اختار مريضك مشاركته.",
    items: [
      "طلبات المرضى للقبول أو الرفض",
      "التنبيهات السريرية",
      "ملفات المرضى",
      "الحصص والتعويض بين الأخصائيين",
      "التقارير الشهرية",
      "ملاحظات منظّمة",
    ],
    principle: "تدعم SynQ قرارك ولا تحلّ محلّه أبداً.",
    cta: "طلب حساب أخصائي",
    more: "اكتشف فضاء الأخصائيين",
  },
  faq: {
    rail: "الأسئلة",
    eyebrow: "الأسئلة الشائعة",
    titleA: "الأسئلة",
    titleB: "الشائعة.",
    items: [
      ["هل تعوّض SynQ طبيبي النفسي؟", "لا، فهي ترافق المتابعة بين المواعيد."],
      ["هل تقدّم SynQ تشخيصاً؟", "لا، الاستبيان يساعد على التوجيه فقط."],
      ["ماذا أفعل في حالة الطوارئ؟", "لا تنتظر رداً من SynQ. في تونس اتصل بالرقم {tn}."],
    ],
  },
};

const fr: HomeSpacesCopy = {
  parents: {
    rail: "Parents",
    eyebrow: "Espace parents",
    titleA: "Suivez votre enfant,",
    titleB: "avec son clinicien.",
    intro: "Un suivi du quotidien, encadré par le clinicien de votre enfant.",
    steps: [
      "Créez votre compte parent.",
      "Demandez le lien avec votre enfant en indiquant son clinicien.",
      "Le clinicien valide le lien et décide de ce que vous pouvez voir.",
    ],
    note: "Rien sur votre enfant n'est partagé avant l'accord de son clinicien.",
    cta: "Créer un compte parent",
  },
  adults: {
    rail: "Adultes",
    eyebrow: "Espace adultes",
    titleA: "Mira vous oriente,",
    titleB: "Lumina vous accompagne.",
    intro: "Pour les adultes vivant avec un TDAH, un trouble bipolaire ou une psychose.",
    items: [
      ["Mira", "un questionnaire d'orientation au début. Ce n'est pas un diagnostic."],
      ["Lumina", "un point rapide chaque jour et un journal privé."],
      ["Spark", "votre organisateur du quotidien, pour le TDAH."],
      ["Vos données", "vous choisissez ce que votre clinicien voit."],
    ],
    cta: "Commencer avec Mira",
    more: "Découvrir les parcours de soins",
  },
  clinicians: {
    rail: "Cliniciens",
    eyebrow: "Espace cliniciens",
    titleA: "Voyez ce qui a changé",
    titleB: "depuis la dernière visite.",
    intro: "Uniquement ce que votre patient a choisi de partager.",
    items: [
      "Demandes de patients à accepter ou refuser",
      "Alertes cliniques",
      "Profils des patients",
      "Séances et remplacements",
      "Rapports mensuels",
      "Notes structurées",
    ],
    principle: "SynQ aide votre jugement et ne le remplace jamais.",
    cta: "Demander un accès clinicien",
    more: "Découvrir l'espace cliniciens",
  },
  faq: {
    rail: "FAQ",
    eyebrow: "FAQ",
    titleA: "Questions",
    titleB: "fréquentes.",
    items: [
      ["SynQ remplace-t-il mon psychiatre ?", "Non. Il accompagne le suivi entre les consultations."],
      ["SynQ pose-t-il un diagnostic ?", "Non. Le questionnaire sert à vous orienter."],
      ["Que faire en cas d'urgence ?", "N'attendez pas de réponse de SynQ. En Tunisie, appelez le {tn}."],
    ],
  },
};

export const homeSpacesCopy: Record<SiteLang, HomeSpacesCopy> = { en, ar, fr };
