import type { LegalConfig } from "@/config/legal";
import type { SiteLang } from "@/lib/i18n/config";
import { trustCopy } from "@/lib/i18n/trust";

/**
 * Copy for /privacy ("Privacy Policy & Terms of Use"), the legal links, the consent line and the 404 page.
 *
 * Sections reuse statements already published in lib/i18n/trust.ts (so the two can never drift) and name the facts it needs from config/legal.ts. A fact that is `null`, or a section with no approved
 * text, is left out. Titles are interface labels, not legal wording.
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
};

export type LegalDocument = { id: "privacy" | "terms"; title: string; sections: readonly LegalSection[] };

type LegalUi = {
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
        { id: "privacy-retention", title: pick({ en: "How long we keep it", ar: "مدة الاحتفاظ", fr: "Durée de conservation" }), points: [], retention: true },
        {
          id: "privacy-rights",
          title: pick({ en: "Your rights", ar: "حقوقك", fr: "Vos droits" }),
          points: [
            point(lang, "privacy", 2),
            point(lang, "data-handling", 3),
            pick({
              en: "You can ask to access, correct, delete or export your data, and withdraw your consent at any time, using the contact details at the bottom of this page. We reply by e-mail.",
              ar: "يمكنك طلب الاطلاع على بياناتك أو تصحيحها أو حذفها أو تصديرها، وسحب موافقتك في أي وقت، عبر بيانات التواصل في أسفل هذه الصفحة. نردّ عليك بالبريد الإلكتروني.",
              fr: "Vous pouvez demander l'accès à vos données, leur rectification, leur suppression ou leur export, et retirer votre consentement à tout moment, via les coordonnées en bas de cette page. Nous répondons par e-mail.",
            }),
          ],
        },
        { id: "privacy-minors", title: pick({ en: "Minors and guardians", ar: "القاصرون وأولياء الأمور", fr: "Mineurs et représentants légaux" }), points: [pick({ en: "A child's account is created and managed by a parent or legal guardian, who gives consent on the child's behalf and decides what is shared. Adults create their own account.", ar: "يُنشئ أحد الوالدين أو الوصي القانوني حساب الطفل ويديره، ويعطي الموافقة نيابةً عنه ويقرر ما يُشارَك. أما البالغون فينشئون حساباتهم بأنفسهم.", fr: "Le compte d'un enfant est créé et géré par un parent ou un représentant légal, qui donne son consentement au nom de l'enfant et décide de ce qui est partagé. Les adultes créent leur propre compte." })] },
        { id: "privacy-security", title: pick({ en: "Security", ar: "الأمان", fr: "Sécurité" }), points: [point(lang, "security", 0), point(lang, "security", 1), point(lang, "security", 3)] },
        { id: "privacy-emergency", title: pick({ en: "SynQ is not an emergency service", ar: "SynQ ليست خدمة طوارئ", fr: "SynQ n'est pas un service d'urgence" }), points: [trustCopy[lang].contact.urgent], emergency: true },
        { id: "privacy-contact", title: contactTitle, points: [], contact: true },
      ],
    },
    {
      id: "terms",
      title: pick({ en: "Terms of Use", ar: "شروط الاستخدام", fr: "Conditions d'utilisation" }),
      sections: [
        { id: "terms-purpose", title: pick({ en: "Purpose", ar: "الغرض", fr: "Objet" }), points: [pick({ en: "SynQ gives adults, parents and clinicians a place to prepare for and follow up on care for ADHD, bipolar disorder and psychosis. It is available in Tunisia. You must be an adult, or a child with an account managed by a parent or guardian.", ar: "تمنح SynQ البالغين والأهل والمختصين مساحة للتحضير للرعاية ومتابعتها في حالات فرط الحركة وتشتت الانتباه والاضطراب ثنائي القطب والذهان. الخدمة متاحة في تونس. يجب أن تكون بالغاً، أو طفلاً بحساب يديره أحد الوالدين أو الوصي.", fr: "SynQ offre aux adultes, aux parents et aux cliniciens un espace pour préparer et suivre les soins du TDAH, du trouble bipolaire et de la psychose. Le service est disponible en Tunisie. Vous devez être majeur, ou un enfant dont le compte est géré par un parent ou un représentant légal." })] },
        { id: "terms-scope", title: pick({ en: "No diagnosis, no emergency service", ar: "لا تشخيص ولا طوارئ", fr: "Ni diagnostic, ni service d'urgence" }), points: [point(lang, "terms", 0), trustCopy[lang].contact.urgent] },
        { id: "terms-account", title: pick({ en: "Your account", ar: "حسابك", fr: "Votre compte" }), points: [point(lang, "terms", 1)] },
        { id: "terms-clinical", title: pick({ en: "Clinical responsibility", ar: "المسؤولية السريرية", fr: "Responsabilité clinique" }), points: [point(lang, "terms", 2)] },
        { id: "terms-use", title: pick({ en: "Acceptable use", ar: "الاستخدام المقبول", fr: "Utilisation acceptable" }), points: [pick({ en: "Use SynQ only for yourself or for a child you are responsible for. Do not share your login, try to reach other people's data, or use SynQ to harm anyone. We may suspend an account that puts people or the service at risk.", ar: "استخدم SynQ لنفسك فقط أو لطفل أنت مسؤول عنه. لا تشارك بيانات دخولك، ولا تحاول الوصول إلى بيانات الآخرين، ولا تستخدم SynQ لإيذاء أحد. يجوز لنا تعليق أي حساب يعرّض الأشخاص أو الخدمة للخطر.", fr: "Utilisez SynQ uniquement pour vous ou pour un enfant dont vous êtes responsable. Ne partagez pas vos identifiants, n'essayez pas d'accéder aux données d'autrui et n'utilisez pas SynQ pour nuire à qui que ce soit. Nous pouvons suspendre un compte qui met des personnes ou le service en danger." })] },
        { id: "terms-liability", title: pick({ en: "Limitation of liability", ar: "حدود المسؤولية", fr: "Limitation de responsabilité" }), points: [pick({ en: "SynQ supports care between appointments and does not replace your clinician. We work to keep the service available and accurate, but cannot promise it will be uninterrupted or error-free. Within the limits of the law, SynQ is not liable for decisions taken only on the basis of what the service shows.", ar: "تدعم SynQ الرعاية بين المواعيد ولا تحل محل مختصك. نعمل على إبقاء الخدمة متاحة ودقيقة، لكننا لا نعد بأنها ستعمل دون انقطاع أو أخطاء. وضمن حدود القانون، لا تتحمل SynQ مسؤولية القرارات المتخذة بالاعتماد على ما تعرضه الخدمة وحده.", fr: "SynQ accompagne les soins entre les rendez-vous et ne remplace pas votre clinicien. Nous veillons à la disponibilité et à l'exactitude du service, sans pouvoir promettre qu'il sera sans interruption ni erreur. Dans les limites de la loi, SynQ n'est pas responsable des décisions prises sur la seule base de ce que le service affiche." })] },
        { id: "terms-ip", title: pick({ en: "Intellectual property", ar: "الملكية الفكرية", fr: "Propriété intellectuelle" }), points: [pick({ en: "The SynQ name, software and content belong to SynQ. What you write stays yours: you only give SynQ the right to store and process it to provide the service to you.", ar: "اسم SynQ وبرمجياتها ومحتواها ملك لـ SynQ. ما تكتبه يبقى ملكك: أنت تمنح SynQ فقط حق حفظه ومعالجته لتقديم الخدمة لك.", fr: "Le nom SynQ, le logiciel et les contenus appartiennent à SynQ. Ce que vous écrivez reste à vous : vous accordez seulement à SynQ le droit de le conserver et de le traiter pour vous fournir le service." })] },
        { id: "terms-law", title: pick({ en: "Governing law", ar: "القانون الواجب التطبيق", fr: "Droit applicable" }), points: [], facts: ["governingLaw"] },
        { id: "terms-contact", title: contactTitle, points: [], contact: true },
      ],
    },
  ];
}

export const legalDocuments: Record<SiteLang, readonly [LegalDocument, LegalDocument]> = { en: documents("en"), ar: documents("ar"), fr: documents("fr") };

export const legalUi: Record<SiteLang, LegalUi> = {
  en: {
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
      aiSubprocessors: "Sous-traitants IA",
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
    legalNav: "Informations légales",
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
