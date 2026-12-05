import type { LegalConfig } from "@/config/legal";
import type { SiteLang } from "@/lib/i18n/config";
import { trustCopy } from "@/lib/i18n/trust";

/**
 * Copy for /privacy ("Privacy Policy & Terms of Use"), the legal links, the consent line and the 404 page.
 *
 * Legal text is never written here. Each section reuses statements already published in lib/i18n/trust.ts (so the two can
 * never drift) and names the facts it needs from config/legal.ts. A fact that is `null`, or a section with no approved
 * text, renders <PendingLegalField />: "To be confirmed before launch". Titles are interface labels, not legal wording.
 */

/** Facts a section renders from config/legal.ts, in order. */
export type LegalFact = "controllerName" | "controllerAddress" | "privacyEmail" | "dpoContact" | "hostingCountry" | "hostingProvider" | "aiSubprocessors" | "governingLaw";

export type LegalSection = {
  id: string;
  title: string;
  /** Statements reused verbatim from lib/i18n/trust.ts. */
  points: readonly string[];
  facts?: readonly LegalFact[];
  /** Retention periods from config/legal.ts. */
  retention?: boolean;
  /** "Are journals used to train models?": shown only once config/legal.ts answers it. */
  training?: boolean;
  /** Emergency numbers from config/emergency.ts. */
  emergency?: boolean;
  contact?: boolean;
  /** A part with no approved text yet: shown as one pending line with this label. */
  pending?: string;
};

export type LegalDocument = { id: "privacy" | "terms"; title: string; sections: readonly LegalSection[] };

type LegalUi = {
  /** Shown wherever a fact or a text is not confirmed yet. */
  pending: string;
  title: string;
  seoTitle: string;
  seoDescription: string;
  intro: string;
  version: string;
  lastUpdated: string;
  contents: string;
  facts: Record<LegalFact, string>;
  retention: Record<LegalConfig["retentionPeriods"][number]["category"], string>;
  training: { yes: string; no: string };
  privacy: string;
  terms: string;
  privacyPolicy: string;
  legalNav: string;
  /** `{terms}` and `{privacy}` are replaced by links. */
  agree: string;
  /** Appended to the consent line once config/legal.ts has a version: `{version}` is replaced. */
  agreeVersion: string;
  agreeError: string;
  /** `{privacy}` is replaced by a link. */
  subscribeConsent: string;
  notFound: { seoTitle: string; seoDescription: string; title: string; body: string; home: string; support: string };
};

const point = (lang: SiteLang, id: string, index: number) => trustCopy[lang].sections.find((section) => section.id === id)!.points[index];
const points = (lang: SiteLang, id: string) => trustCopy[lang].sections.find((section) => section.id === id)!.points;

function documents(lang: SiteLang): readonly [LegalDocument, LegalDocument] {
  const pick = (t: { en: string; ar: string; fr: string }) => t[lang];
  const contactTitle = trustCopy[lang].sections.find((section) => section.id === "contact")!.title;
  return [
    {
      id: "privacy",
      title: pick({ en: "Privacy Policy", ar: "سياسة الخصوصية", fr: "Politique de confidentialité" }),
      sections: [
        { id: "privacy-who", title: pick({ en: "Who we are", ar: "من نحن", fr: "Qui nous sommes" }), points: [], facts: ["controllerName", "controllerAddress", "privacyEmail", "dpoContact"] },
        { id: "privacy-collect", title: pick({ en: "What we collect", ar: "ما نجمعه", fr: "Ce que nous collectons" }), points: [point(lang, "data-handling", 0)] },
        { id: "privacy-why", title: pick({ en: "Why we use it", ar: "لماذا نستخدمه", fr: "Pourquoi nous l'utilisons" }), points: [point(lang, "data-handling", 1)] },
        { id: "privacy-who-sees", title: pick({ en: "Who sees what", ar: "من يرى ماذا", fr: "Qui voit quoi" }), points: [...points(lang, "privacy"), point(lang, "security", 2)] },
        {
          id: "privacy-ai",
          title: pick({ en: "What the AI does", ar: "ما يفعله الذكاء الاصطناعي", fr: "Ce que fait l'IA" }),
          points: [point(lang, "data-handling", 2), ...points(lang, "responsible-ai")],
          facts: ["aiSubprocessors"],
          training: true,
        },
        { id: "privacy-where", title: pick({ en: "Where your data is stored", ar: "أين تُحفظ البيانات", fr: "Où vos données sont conservées" }), points: [], facts: ["hostingCountry", "hostingProvider"] },
        { id: "privacy-retention", title: pick({ en: "How long we keep it", ar: "مدة الاحتفاظ", fr: "Durée de conservation" }), points: [], retention: true },
        {
          id: "privacy-rights",
          title: pick({ en: "Your rights", ar: "حقوقك", fr: "Vos droits" }),
          points: [point(lang, "privacy", 2), point(lang, "data-handling", 3)],
          pending: pick({ en: "Rights of access, rectification, deletion, withdrawal of consent and export, and how to exercise them", ar: "حقوق الاطلاع والتصحيح والحذف وسحب الموافقة والتصدير، وطريقة ممارستها", fr: "Droits d'accès, de rectification, de suppression, de retrait du consentement et d'exportation, et façon de les exercer" }),
        },
        { id: "privacy-minors", title: pick({ en: "Minors and guardians", ar: "القاصرون وأولياء الأمور", fr: "Mineurs et représentants légaux" }), points: [], pending: pick({ en: "Use by minors and the role of guardians", ar: "شروط استخدام القاصرين ودور أولياء الأمور", fr: "Utilisation par les mineurs et rôle des représentants légaux" }) },
        { id: "privacy-security", title: pick({ en: "Security", ar: "الأمان", fr: "Sécurité" }), points: [point(lang, "security", 0), point(lang, "security", 1), point(lang, "security", 3)] },
        { id: "privacy-emergency", title: pick({ en: "SynQ is not an emergency service", ar: "SynQ ليست خدمة طوارئ", fr: "SynQ n'est pas un service d'urgence" }), points: [trustCopy[lang].contact.urgent], emergency: true },
        { id: "privacy-contact", title: contactTitle, points: [], contact: true },
      ],
    },
    {
      id: "terms",
      title: pick({ en: "Terms of Use", ar: "شروط الاستخدام", fr: "Conditions d'utilisation" }),
      sections: [
        { id: "terms-purpose", title: pick({ en: "Purpose", ar: "الغرض", fr: "Objet" }), points: [], pending: pick({ en: "Purpose of the service and who may use it", ar: "الغرض من الخدمة ومن يحق له استخدامها", fr: "Objet du service et personnes autorisées à l'utiliser" }) },
        { id: "terms-scope", title: pick({ en: "No diagnosis, no emergency service", ar: "لا تشخيص ولا طوارئ", fr: "Ni diagnostic, ni service d'urgence" }), points: [point(lang, "terms", 0), trustCopy[lang].contact.urgent] },
        { id: "terms-account", title: pick({ en: "Your account", ar: "حسابك", fr: "Votre compte" }), points: [point(lang, "terms", 1)] },
        { id: "terms-clinical", title: pick({ en: "Clinical responsibility", ar: "المسؤولية السريرية", fr: "Responsabilité clinique" }), points: [point(lang, "terms", 2)] },
        { id: "terms-use", title: pick({ en: "Acceptable use", ar: "الاستخدام المقبول", fr: "Utilisation acceptable" }), points: [], pending: pick({ en: "Acceptable use rules", ar: "قواعد الاستخدام المقبول", fr: "Règles d'utilisation acceptable" }) },
        { id: "terms-liability", title: pick({ en: "Limitation of liability", ar: "حدود المسؤولية", fr: "Limitation de responsabilité" }), points: [], pending: pick({ en: "Limits of SynQ's liability", ar: "حدود مسؤولية SynQ", fr: "Limites de la responsabilité de SynQ" }) },
        { id: "terms-ip", title: pick({ en: "Intellectual property", ar: "الملكية الفكرية", fr: "Propriété intellectuelle" }), points: [], pending: pick({ en: "Intellectual property terms", ar: "أحكام الملكية الفكرية", fr: "Conditions relatives à la propriété intellectuelle" }) },
        { id: "terms-law", title: pick({ en: "Governing law", ar: "القانون الواجب التطبيق", fr: "Droit applicable" }), points: [], facts: ["governingLaw"] },
        { id: "terms-contact", title: contactTitle, points: [], contact: true },
      ],
    },
  ];
}

export const legalDocuments: Record<SiteLang, readonly [LegalDocument, LegalDocument]> = { en: documents("en"), ar: documents("ar"), fr: documents("fr") };

export const legalUi: Record<SiteLang, LegalUi> = {
  en: {
    pending: "To be confirmed before launch",
    title: "Privacy Policy & Terms of Use",
    seoTitle: "Privacy Policy & Terms of Use",
    seoDescription: "How SynQ handles your information, who sees what, and the terms of use. SynQ is not a diagnosis or an emergency service.",
    intro: "Two documents on one page: how SynQ handles your information, then the terms for using it.",
    version: "Version",
    lastUpdated: "Last updated",
    contents: "On this page",
    facts: {
      controllerName: "Data controller",
      controllerAddress: "Registered address",
      privacyEmail: "Privacy contact",
      dpoContact: "Data protection officer",
      hostingCountry: "Country where data is stored",
      hostingProvider: "Hosting provider",
      aiSubprocessors: "AI service providers",
      governingLaw: "Governing law",
    },
    retention: {
      account: "Account details",
      checkins: "Daily check-ins",
      journal: "Journal entries",
      orientation: "Orientation answers",
      clinicianNotes: "Clinician notes",
      accessLogs: "Access logs",
    },
    training: { yes: "Journal entries are used to train AI models.", no: "Journal entries are not used to train AI models." },
    privacy: "Privacy",
    terms: "Terms",
    privacyPolicy: "Privacy Policy",
    legalNav: "Legal",
    agree: "I agree to the {terms} and {privacy}.",
    agreeVersion: " (version {version})",
    agreeError: "Please accept the Terms and Privacy Policy to create your account.",
    subscribeConsent: "By subscribing, you agree to our {privacy}.",
    notFound: {
      seoTitle: "Page not found",
      seoDescription: "This page does not exist or has moved. Go back to the SynQ home page or contact support.",
      title: "Page not found",
      body: "The page you are looking for does not exist or has moved.",
      home: "Back to home",
      support: "Contact support",
    },
  },
  ar: {
    pending: "يُؤكَّد قبل الإطلاق",
    title: "سياسة الخصوصية وشروط الاستخدام",
    seoTitle: "سياسة الخصوصية وشروط الاستخدام",
    seoDescription: "كيف تتعامل SynQ مع معلوماتك، ومن يرى ماذا، وشروط الاستخدام. SynQ ليست تشخيصاً ولا خدمة طوارئ.",
    intro: "وثيقتان في صفحة واحدة: كيف تتعامل SynQ مع معلوماتك، ثم شروط استخدامها.",
    version: "الإصدار",
    lastUpdated: "آخر تحديث",
    contents: "في هذه الصفحة",
    facts: {
      controllerName: "المسؤول عن معالجة البيانات",
      controllerAddress: "العنوان المسجّل",
      privacyEmail: "التواصل بشأن الخصوصية",
      dpoContact: "مسؤول حماية البيانات",
      hostingCountry: "بلد حفظ البيانات",
      hostingProvider: "مزوّد الاستضافة",
      aiSubprocessors: "مزوّدو خدمات الذكاء الاصطناعي",
      governingLaw: "القانون الواجب التطبيق",
    },
    retention: {
      account: "بيانات الحساب",
      checkins: "التسجيلات اليومية",
      journal: "مدخلات المفكرة",
      orientation: "إجابات التوجيه",
      clinicianNotes: "ملاحظات المختص",
      accessLogs: "سجلات الاطلاع",
    },
    training: { yes: "تُستخدم مدخلات المفكرة لتدريب نماذج الذكاء الاصطناعي.", no: "لا تُستخدم مدخلات المفكرة لتدريب نماذج الذكاء الاصطناعي." },
    privacy: "الخصوصية",
    terms: "الشروط",
    privacyPolicy: "سياسة الخصوصية",
    legalNav: "قانوني",
    agree: "أوافق على {terms} و{privacy}.",
    agreeVersion: " (الإصدار {version})",
    agreeError: "يرجى الموافقة على الشروط وسياسة الخصوصية لإنشاء حسابك.",
    subscribeConsent: "بالاشتراك فإنك توافق على {privacy}.",
    notFound: {
      seoTitle: "الصفحة غير موجودة",
      seoDescription: "هذه الصفحة غير موجودة أو تم نقلها. عد إلى الصفحة الرئيسية لـ SynQ أو تواصل مع الدعم.",
      title: "الصفحة غير موجودة",
      body: "الصفحة التي تبحث عنها غير موجودة أو تم نقلها.",
      home: "العودة إلى الرئيسية",
      support: "تواصل مع الدعم",
    },
  },
  fr: {
    pending: "À confirmer avant le lancement",
    title: "Politique de confidentialité et conditions d'utilisation",
    seoTitle: "Politique de confidentialité et conditions d'utilisation",
    seoDescription: "Comment SynQ traite vos informations, qui voit quoi, et les conditions d'utilisation. SynQ n'est ni un diagnostic ni un service d'urgence.",
    intro: "Deux documents sur une même page : comment SynQ traite vos informations, puis les conditions pour l'utiliser.",
    version: "Version",
    lastUpdated: "Dernière mise à jour",
    contents: "Sur cette page",
    facts: {
      controllerName: "Responsable du traitement",
      controllerAddress: "Adresse du siège",
      privacyEmail: "Contact confidentialité",
      dpoContact: "Délégué à la protection des données",
      hostingCountry: "Pays de conservation des données",
      hostingProvider: "Hébergeur",
      aiSubprocessors: "Fournisseurs de services d'IA",
      governingLaw: "Droit applicable",
    },
    retention: {
      account: "Informations du compte",
      checkins: "Points quotidiens",
      journal: "Entrées du journal",
      orientation: "Réponses d'orientation",
      clinicianNotes: "Notes des cliniciens",
      accessLogs: "Journaux d'accès",
    },
    training: { yes: "Les entrées du journal sont utilisées pour entraîner des modèles d'IA.", no: "Les entrées du journal ne sont pas utilisées pour entraîner des modèles d'IA." },
    privacy: "Confidentialité",
    terms: "Conditions",
    privacyPolicy: "Politique de confidentialité",
    legalNav: "Mentions légales",
    agree: "J'accepte les {terms} et la {privacy}.",
    agreeVersion: " (version {version})",
    agreeError: "Veuillez accepter les Conditions et la Politique de confidentialité pour créer votre compte.",
    subscribeConsent: "En vous abonnant, vous acceptez notre {privacy}.",
    notFound: {
      seoTitle: "Page introuvable",
      seoDescription: "Cette page n'existe pas ou a été déplacée. Retournez à l'accueil de SynQ ou contactez l'assistance.",
      title: "Page introuvable",
      body: "La page que vous cherchez n'existe pas ou a été déplacée.",
      home: "Retour à l'accueil",
      support: "Contacter l'assistance",
    },
  },
};
