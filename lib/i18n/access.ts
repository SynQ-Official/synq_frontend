import type { SiteLang } from "@/lib/i18n/config";

/**
 * Copy for /invite (opening a clinician's invitation, or joining without one) and /clinic-access (a clinician applies;
 * the SynQ team reviews every application). Every Arabic string is listed for review by an Arabic-speaking clinician.
 */
export type AccessCopy = {
  invite: {
    seoTitle: string;
    seoDescription: string;
    eyebrow: string;
    title: string;
    body: string;
    pasteLabel: string;
    pastePlaceholder: string;
    pasteHint: string;
    pasteSubmit: string;
    pasteError: string;
    signedUp: string;
    signIn: string;
    adults: { title: string; body: string; link: string };
    none: { title: string; body: string; messageLabel: string; message: string; copy: string; copied: string };
    parents: { title: string; body: string; link: string };
    clinicians: { title: string; link: string };
  };
  clinic: {
    seoTitle: string;
    seoDescription: string;
    eyebrow: string;
    title: string;
    body: string;
    noPatientData: string;
    /** The primary action: opens the clinician app's sign-up (its address comes from NEXT_PUBLIC_PSY_URL). */
    signUp: string;
    /** Screen-reader cue for the sign-up link, which opens in a new tab. */
    opensNewTab: string;
    form: {
      labels: Record<"fullName" | "email" | "clinicName" | "country" | "phone" | "message", string>;
      countryPlaceholder: string;
      countries: Record<"TN", string>;
      errors: Record<"fullName" | "email" | "clinicName" | "country" | "phone", string>;
      submit: string;
      sending: string;
      /** Followed by the privacy link. */
      privacy: string;
      privacyLink: string;
      sentTitle: string;
      /** Followed by the e-mail address the applicant typed. */
      sentBody: string;
      failures: Record<"rateLimited" | "rejected" | "unavailable", string>;
    };
    /** The panel beside the form (same shape as the patient auth panel), written for clinics. */
    brand: { eyebrow: string; titleA: string; titleB: string; body: string; points: readonly string[]; quote: string };
  };
};

const en: AccessCopy = {
  invite: {
    seoTitle: "Join SynQ with your clinic invitation",
    seoDescription: "Patients join SynQ through their clinic. Open the invitation e-mail from your clinic, or learn how to ask your clinician.",
    eyebrow: "Clinic invitation",
    title: "Open your clinic invitation",
    body: "Your clinic sends the invitation by e-mail. Open the link in that e-mail to create your private account. The link works once, for your address only.",
    pasteLabel: "Or paste the link from the e-mail",
    pastePlaceholder: "https://…/invitation?token=…",
    pasteHint: "Nothing is sent until you continue. Your clinic's link is checked on the next page.",
    pasteSubmit: "Continue",
    pasteError: "This doesn't look like a SynQ invitation link. Copy the whole link from the e-mail.",
    signedUp: "Already joined?",
    signIn: "Sign in",
    none: {
      title: "No invitation yet?",
      body: "SynQ works through clinics. Ask your clinician whether their clinic offers it. You can send them this message.",
      messageLabel: "Message for your clinician",
      message: "Hello. I would like to use SynQ between our appointments. Does the clinic offer it? If so, could you send me an invitation? Thank you.",
      copy: "Copy the message",
      copied: "Copied",
    },
    parents: {
      title: "Are you a parent?",
      body: "Parents have their own account, separate from their teenager's. Your teenager's clinician approves the link between you.",
      link: "Parent portal",
    },
    adults: {
      title: "No invitation? You don't need one.",
      body: "Adults can create their own account and start with Mira right away. Connect a clinician later, when you choose.",
      link: "Create your account",
    },
    clinicians: { title: "Are you a clinician?", link: "Apply for access" },
  },
  clinic: {
    seoTitle: "Apply as a clinician: ADHD and bipolar follow-up",
    seoDescription: "Licensed clinicians in Tunisia can apply to use SynQ with their patients. The SynQ team reviews every application and replies by e-mail.",
    eyebrow: "For clinicians",
    title: "Apply as a clinician",
    body: "For licensed clinicians and clinics in Tunisia. Send us your details and the SynQ team will reply by e-mail. Every licence is verified before a clinician can see patients.",
    noPatientData: "Please don't include any patient information.",
    opensNewTab: "(opens in a new tab)",
    signUp: "Create your clinician account",
    form: {
      labels: {
        fullName: "Full name",
        email: "Work e-mail",
        clinicName: "Clinic or practice",
        country: "Country",
        phone: "Phone (optional)",
        message: "Message (optional)",
      },
      countryPlaceholder: "Choose a country",
      countries: { TN: "Tunisia" },
      errors: {
        fullName: "Enter your full name.",
        email: "Enter a valid e-mail address.",
        clinicName: "Enter the name of your clinic or practice.",
        country: "Choose a country.",
        phone: "Enter a valid phone number, or leave it empty.",
      },
      submit: "Send my request",
      sending: "Sending…",
      privacy: "We use these details only to review your request and reply to you.",
      privacyLink: "Privacy policy",
      sentTitle: "Your request is with the SynQ team",
      sentBody: "We will reply to",
      failures: {
        rateLimited: "Too many requests from this connection. Please wait a few minutes and try again.",
        rejected: "Some details were not accepted. Check the fields and try again.",
        unavailable: "We could not confirm that your request was sent. Check your connection and try again.",
      },
    },
    brand: {
      eyebrow: "For clinicians",
      titleA: "Follow patients",
      titleB: "between visits.",
      body: "Clinician Hub, for licensed clinicians: patients choose you, you accept who you can follow, and you see only what each one chose to share, plus safety alerts with the evidence behind them.",
      points: ["Every application reviewed by the SynQ team", "Shared data only, plus safety alerts", "SynQ never diagnoses: you decide"],
      quote: "No account opens in Clinician Hub before the SynQ team has reviewed it.",
    },
  },
};

const ar: AccessCopy = {
  invite: {
    seoTitle: "انضم إلى SynQ بدعوة من عيادتك",
    seoDescription: "ينضم المرضى إلى SynQ عن طريق عيادتهم. افتح بريد الدعوة من عيادتك، أو اعرف كيف تطلبها من مختصك.",
    eyebrow: "دعوة العيادة",
    title: "افتح دعوة عيادتك",
    body: "ترسل عيادتك الدعوة بالبريد الإلكتروني. افتح الرابط في ذلك البريد لإنشاء حسابك الخاص. الرابط يعمل مرة واحدة، ولعنوانك فقط.",
    pasteLabel: "أو الصق الرابط من البريد",
    pastePlaceholder: "https://…/invitation?token=…",
    pasteHint: "لا يُرسَل شيء قبل أن تتابع. يُتحقَّق من رابط عيادتك في الصفحة التالية.",
    pasteSubmit: "متابعة",
    pasteError: "لا يبدو هذا رابط دعوة من SynQ. انسخ الرابط كاملاً من البريد.",
    signedUp: "انضممت من قبل؟",
    signIn: "تسجيل الدخول",
    none: {
      title: "ما عندك دعوة بعد؟",
      body: "تعمل SynQ عن طريق العيادات. اسأل مختصك إن كانت عيادته تقدّمها. وتقدر ترسل له هذه الرسالة.",
      messageLabel: "رسالة إلى مختصك",
      message: "مرحباً. أرغب في استخدام SynQ بين مواعيدنا. هل تقدّمها العيادة؟ إن كان كذلك، هل يمكن إرسال دعوة لي؟ شكراً.",
      copy: "انسخ الرسالة",
      copied: "تم النسخ",
    },
    parents: {
      title: "هل أنت ولي أمر؟",
      body: "لأولياء الأمور حسابهم الخاص، منفصل عن حساب الابن أو الابنة. ويوافق مختص الابن أو الابنة على الربط بينكما.",
      link: "بوابة الأهل",
    },
    adults: {
      title: "ما عندك دعوة؟ لا تحتاج إليها.",
      body: "يمكن للبالغين إنشاء حسابهم بأنفسهم والبدء مع ميرا فوراً. واربط حسابك بمختص لاحقاً، متى اخترت.",
      link: "أنشئ حسابك",
    },
    clinicians: { title: "هل أنت مختص؟", link: "قدّم طلب انضمام" },
  },
  clinic: {
    seoTitle: "طلب انضمام المختصين: متابعة فرط الحركة وثنائي القطب",
    seoDescription: "يمكن للمختصين المرخّصين في تونس التقدّم لاستخدام SynQ مع مرضاهم. يراجع فريق SynQ كل طلب ويرد بالبريد الإلكتروني.",
    eyebrow: "للمختصين",
    title: "قدّم طلب انضمام كمختص",
    body: "للمختصين المرخّصين والعيادات في تونس. أرسل بياناتك وسيرد عليك فريق SynQ بالبريد الإلكتروني. يُتحقق من كل ترخيص قبل أن يتمكن المختص من رؤية المرضى.",
    noPatientData: "يرجى عدم ذكر أي معلومات عن المرضى.",
    opensNewTab: "(يُفتح في نافذة جديدة)",
    signUp: "أنشئ حساب المختص",
    form: {
      labels: {
        fullName: "الاسم الكامل",
        email: "البريد الإلكتروني المهني",
        clinicName: "العيادة أو المركز",
        country: "البلد",
        phone: "الهاتف (اختياري)",
        message: "رسالة (اختياري)",
      },
      countryPlaceholder: "اختر البلد",
      countries: { TN: "تونس" },
      errors: {
        fullName: "أدخل اسمك الكامل.",
        email: "أدخل عنوان بريد إلكتروني صحيحاً.",
        clinicName: "أدخل اسم العيادة أو المركز.",
        country: "اختر البلد.",
        phone: "أدخل رقم هاتف صحيحاً، أو اترك الحقل فارغاً.",
      },
      submit: "أرسل طلبي",
      sending: "جارٍ الإرسال…",
      privacy: "نستخدم هذه البيانات فقط لمراجعة طلبك والرد عليك.",
      privacyLink: "سياسة الخصوصية",
      sentTitle: "وصل طلبك إلى فريق SynQ",
      sentBody: "سنرد على",
      failures: {
        rateLimited: "طلبات كثيرة من هذا الاتصال. انتظر بضع دقائق ثم أعد المحاولة.",
        rejected: "لم تُقبل بعض البيانات. راجع الحقول ثم أعد المحاولة.",
        unavailable: "تعذّر التأكد من إرسال طلبك. تحقق من اتصالك ثم أعد المحاولة.",
      },
    },
    brand: {
      eyebrow: "للمختصين",
      titleA: "تابع مرضاك",
      titleB: "بين الزيارات.",
      body: "فضاء الأخصائيين للمختصين المرخّصين: يختارك المرضى، وتقبل من تستطيع متابعته، ولا ترى إلا ما اختار كل منهم مشاركته، مع تنبيهات السلامة وأدلتها.",
      points: ["كل طلب يراجعه فريق SynQ", "البيانات المُشارَكة فقط، مع تنبيهات السلامة", "لا تشخّص SynQ أبداً: القرار لك"],
      quote: "لا يُفتح أي حساب في فضاء الأخصائيين قبل أن يراجعه فريق SynQ.",
    },
  },
};

const fr: AccessCopy = {
  invite: {
    seoTitle: "Rejoindre SynQ avec l'invitation de votre clinique",
    seoDescription: "Les patients rejoignent SynQ par leur clinique. Ouvrez l'e-mail d'invitation de votre clinique, ou découvrez comment en parler à votre clinicien.",
    eyebrow: "Invitation de la clinique",
    title: "Ouvrez l'invitation de votre clinique",
    body: "Votre clinique envoie l'invitation par e-mail. Ouvrez le lien de cet e-mail pour créer votre compte privé. Le lien fonctionne une seule fois, pour votre adresse uniquement.",
    pasteLabel: "Ou collez le lien reçu par e-mail",
    pastePlaceholder: "https://…/invitation?token=…",
    pasteHint: "Rien n'est envoyé avant que vous continuiez. Le lien de votre clinique est vérifié sur la page suivante.",
    pasteSubmit: "Continuer",
    pasteError: "Ce lien ne ressemble pas à une invitation SynQ. Copiez le lien complet depuis l'e-mail.",
    signedUp: "Déjà inscrit ?",
    signIn: "Se connecter",
    none: {
      title: "Pas encore d'invitation ?",
      body: "SynQ fonctionne avec les cliniques. Demandez à votre clinicien si sa clinique le propose. Vous pouvez lui envoyer ce message.",
      messageLabel: "Message pour votre clinicien",
      message: "Bonjour. Je souhaiterais utiliser SynQ entre nos rendez-vous. La clinique le propose-t-elle ? Si oui, pourriez-vous m'envoyer une invitation ? Merci.",
      copy: "Copier le message",
      copied: "Copié",
    },
    parents: {
      title: "Vous êtes parent ?",
      body: "Les parents ont leur propre compte, distinct de celui de leur adolescent. Le clinicien de votre adolescent approuve le lien entre vous.",
      link: "Espace parents",
    },
    adults: {
      title: "Pas d'invitation ? Vous n'en avez pas besoin.",
      body: "Les adultes peuvent créer leur propre compte et commencer tout de suite avec Mira. Reliez un clinicien plus tard, quand vous le souhaitez.",
      link: "Créer votre compte",
    },
    clinicians: { title: "Vous êtes clinicien ?", link: "Demander l'accès" },
  },
  clinic: {
    seoTitle: "Candidature clinicien : suivi du TDAH et du bipolaire",
    seoDescription: "Les cliniciens habilités en Tunisie peuvent demander à utiliser SynQ avec leurs patients. L'équipe SynQ examine chaque candidature et répond par e-mail.",
    eyebrow: "Pour les cliniciens",
    title: "Candidater comme clinicien",
    body: "Pour les cliniciens et cliniques habilités en Tunisie. Envoyez-nous vos coordonnées, l'équipe SynQ vous répondra par e-mail. Chaque licence est vérifiée avant qu'un clinicien puisse voir des patients.",
    noPatientData: "N'indiquez aucune information sur un patient.",
    opensNewTab: "(s'ouvre dans un nouvel onglet)",
    signUp: "Créer votre compte clinicien",
    form: {
      labels: {
        fullName: "Nom complet",
        email: "E-mail professionnel",
        clinicName: "Clinique ou cabinet",
        country: "Pays",
        phone: "Téléphone (facultatif)",
        message: "Message (facultatif)",
      },
      countryPlaceholder: "Choisissez un pays",
      countries: { TN: "Tunisie" },
      errors: {
        fullName: "Saisissez votre nom complet.",
        email: "Saisissez une adresse e-mail valide.",
        clinicName: "Saisissez le nom de votre clinique ou cabinet.",
        country: "Choisissez un pays.",
        phone: "Saisissez un numéro valide, ou laissez le champ vide.",
      },
      submit: "Envoyer ma demande",
      sending: "Envoi…",
      privacy: "Nous utilisons ces informations uniquement pour examiner votre demande et vous répondre.",
      privacyLink: "Politique de confidentialité",
      sentTitle: "Votre demande est entre les mains de l'équipe SynQ",
      sentBody: "Nous répondrons à",
      failures: {
        rateLimited: "Trop de demandes depuis cette connexion. Patientez quelques minutes puis réessayez.",
        rejected: "Certaines informations n'ont pas été acceptées. Vérifiez les champs et réessayez.",
        unavailable: "Nous n'avons pas pu confirmer l'envoi de votre demande. Vérifiez votre connexion et réessayez.",
      },
    },
    brand: {
      eyebrow: "Pour les cliniciens",
      titleA: "Suivez vos patients",
      titleB: "entre les visites.",
      body: "Un espace pour les cliniciens habilités : les patients vous choisissent, vous acceptez ceux que vous suivez, et vous ne voyez que ce que chacun a choisi de partager, avec les alertes de sécurité et leurs preuves.",
      points: ["Chaque candidature examinée par l'équipe SynQ", "Uniquement les données partagées, plus les alertes de sécurité", "SynQ ne pose jamais de diagnostic : vous décidez"],
      quote: "Aucun compte clinicien ne s'ouvre avant que l'équipe SynQ l'ait examiné.",
    },
  },
};

export const accessCopy: Record<SiteLang, AccessCopy> = { en, ar, fr };
