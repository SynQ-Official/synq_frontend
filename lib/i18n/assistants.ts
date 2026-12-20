import type { SiteLang } from "@/lib/i18n/config";

/**
 * Words of the three assistants' pages (/mira, /lumina, /clinician) that are not already in lib/i18n/agents.ts, which
 * still holds their search titles, steps, parts, limits and calls to action. Questions and answers are also the
 * pages' FAQPage data: both read them from here.
 */

type Titles = readonly [string, string];
type Pairs = readonly (readonly [string, string])[];
type Page = { subtitle: string; lead: string; faqTitle: Titles; faq: Pairs };

export type AssistantsCopy = {
  /** Link to the emergency numbers. */
  help: string;
  /** Above the links to the neighbouring pages. */
  others: string;
  mira: Page & {
    ask: { title: Titles; question: string; options: readonly string[]; before: string; after: string };
    tools: { title: Titles; items: Pairs };
    limits: { title: string; body: string };
  };
  lumina: Page & { book: Titles; parts: Pairs; goals: Pairs; limits: { title: string; body: string } };
  psy: Page & { share: { title: Titles; intro: string; items: readonly string[]; off: string; orientation: string; alerts: string }; workspace: { title: Titles; items: Pairs }; limits: { title: string; body: string } };
};

const en: AssistantsCopy = {
  help: "Need help now? Emergency numbers",
  others: "Also in SynQ",
  mira: {
    subtitle: "A two-minute first conversation before you see your clinician",
    lead: "SynQ's AI assistant for your first step: a guided questionnaire, written as a chat. You leave with a summary to discuss with a clinician. Mira is software, not a person, and does not diagnose.",
    ask: {
      title: ["One question,", "as Mira asks it."],
      question: "How often do you get outside for a walk during the week?",
      options: ["Never", "Sometimes", "Often"],
      before: "Choose an answer. This is an example: nothing is saved.",
      after: "There is no wrong answer. Mira goes on like this for about two minutes, then gives you your summary.",
    },
    tools: {
      title: ["Questions adapted from", "tools clinicians use."],
      items: [
        ["ASRS v1.1", "Adult ADHD Self-Report Scale"],
        ["MDQ", "Mood Disorder Questionnaire, for bipolar disorder"],
        ["PQ-B", "Prodromal Questionnaire, Brief Version, for psychosis"],
      ],
    },
    limits: {
      title: "An orientation, not a diagnosis",
      body: "Mira never recommends treatment and never replaces a clinician. If an answer suggests you may be in danger, emergency numbers appear at once.",
    },
    faqTitle: ["Questions about", "Mira."],
    faq: [
      ["Does Mira make a diagnosis?", "No. Mira sums up your answers by area and suggests a next step to discuss. Only a licensed clinician can make a diagnosis."],
      ["How long does it take?", "About two minutes, once, when you start with SynQ."],
      ["Who sees my answers?", "They are saved to your account, private by default. Your summary is shared with a clinician only if you choose."],
      ["What happens if an answer suggests danger?", "Mira shows emergency numbers at once, and alerts your clinician if you have connected one. SynQ is not an emergency service: if you are in danger now, call {tn}."],
      ["In which languages can I answer?", "In English or Arabic."],
    ],
  },
  lumina: {
    subtitle: "A 30-second daily check-\u2060in and a private journal",
    lead: "Mood, energy, focus, stress and sleep: five quick questions a day. As days add up, Lumina shows your usual range, so that changes stand out.",
    book: ["A month,", "page by page."],
    goals: [["Walk for ten minutes", "Done"], ["Call a friend", "Partly done"], ["Lights out by 11 pm", "Missed"]],
    parts: [
      ["Daily check-in", "Mood, energy, focus, stress and sleep: five quick questions, about 30 seconds."],
      ["Journal", "Write in English, Arabic or both. Lumina's AI picks out themes and emotions; it never labels you."],
      ["Your usual range", "You, compared with you. It takes shape as your check-ins add up."],
      ["Flexible goals", "Done, partly done or missed: every day counts and none of them judges you."],
      ["Monthly summary", "The month's trends, themes and goals. Your clinician sees it only if you switch sharing on."],
    ],
    limits: {
      title: "Your data, your call",
      body: "Lumina never diagnoses, never scores you against others and never shares your journal without your consent. It is not an emergency service.",
    },
    faqTitle: ["Questions about", "Lumina."],
    faq: [
      ["Who can read my journal?", "Only you, by default. Lumina's AI reads your entries to pick out themes and emotions, for your own follow-up and for emergencies. Your clinician sees what you choose to share, and you can change it at any time."],
      ["What is my usual range?", "The range your own check-ins usually fall in. Lumina compares you with yourself, never with others. Until it takes shape, Lumina simply shows your days."],
      ["What is in the monthly summary?", "The month's trends, journal themes and goals, with what the data can and cannot show."],
      ["Do I need to talk to Mira first?", "Yes, once. Mira's orientation takes about two minutes; your daily space opens right after it."],
      ["What if something I write suggests danger?", "Lumina shows emergency numbers, and alerts your clinician if you have connected one. If you are in danger now, call {tn}."],
    ],
  },
  psy: {
    subtitle: "What changed since the last visit, and only what your patient chose to share",
    lead: "A web hub for licensed clinicians in Tunisia. Patients choose you. You see what each one shares, plus safety alerts with their evidence.",
    share: {
      title: ["Your patient holds", "the thread."],
      intro: "Try it: turn off one category and it leaves the file.",
      items: ["Mood", "Sleep", "Medication", "Orientation"],
      off: "Not shared by the patient",
      orientation: "Mira orientation completed",
      alerts: "Safety alerts always reach you, whatever is shared.",
    },
    workspace: {
      title: ["Your day,", "already in order."],
      items: [
        ["Today", "Sessions, requests and what to review."],
        ["Patient file", "Mood, sleep and sessions on one timeline."],
        ["Alerts", "Open, taken on, resolved: each step is dated."],
        ["Weekly report", "You read it first, then release it to the patient."],
      ],
    },
    limits: {
      title: "Support for judgment, never a substitute",
      body: "Clinician Hub does not diagnose, prescribe or advise treatment. The decision always stays yours. It is not an emergency service.",
    },
    faqTitle: ["Questions from", "clinicians."],
    faq: [
      ["Who can apply?", "Licensed clinicians in Tunisia. The SynQ team reviews every application and replies by e-mail."],
      ["What do I see about a patient?", "Only what that patient chose to share, plus safety alerts with the evidence behind them. Nothing is shared until you accept the request."],
      ["How do patients reach me?", "They choose their clinician and send a request. You decide who joins your caseload."],
      ["Does it suggest a diagnosis or a treatment?", "No. It raises signals and compares each patient with their own usual range. Reading them is your work."],
    ],
  },
};

const fr: AssistantsCopy = {
  help: "Besoin d'aide maintenant\u00A0? Numéros d'urgence",
  others: "Aussi dans SynQ",
  mira: {
    subtitle: "Une première conversation de deux minutes, avant de voir votre clinicien",
    lead: "L'assistante IA de SynQ pour votre premier pas\u00A0: un questionnaire guidé, présenté comme une discussion. Vous repartez avec un résumé à discuter avec un clinicien. Mira est un logiciel, pas une personne, et ne pose aucun diagnostic.",
    ask: {
      title: ["Une question,", "comme Mira la pose."],
      question: "À quelle fréquence sortez-vous marcher dans la semaine\u00A0?",
      options: ["Jamais", "Parfois", "Souvent"],
      before: "Choisissez une réponse. C'est un exemple\u00A0: rien n'est enregistré.",
      after: "Il n'y a pas de mauvaise réponse. Mira continue ainsi environ deux minutes, puis vous remet votre résumé.",
    },
    tools: {
      title: ["Des questions adaptées", "d'outils utilisés par les cliniciens."],
      items: [
        ["ASRS v1.1", "Échelle d'auto-évaluation du TDAH de l'adulte"],
        ["MDQ", "Questionnaire des troubles de l'humeur, pour le trouble bipolaire"],
        ["PQ-B", "Questionnaire prodromique, version brève, pour la psychose"],
      ],
    },
    limits: {
      title: "Une orientation, pas un diagnostic",
      body: "Mira ne recommande jamais de traitement et ne remplace jamais un clinicien. Si une réponse laisse penser à un danger, les numéros d'urgence s'affichent aussitôt.",
    },
    faqTitle: ["Vos questions sur", "Mira."],
    faq: [
      ["Mira pose-t-elle un diagnostic\u00A0?", "Non. Mira résume vos réponses par domaine et suggère une prochaine étape à discuter. Seul un clinicien habilité peut poser un diagnostic."],
      ["Combien de temps cela prend-il\u00A0?", "Environ deux minutes, une seule fois, quand vous commencez avec SynQ."],
      ["Qui voit mes réponses\u00A0?", "Elles sont enregistrées dans votre compte, privées par défaut. Votre résumé n'est partagé avec un clinicien que si vous le décidez."],
      ["Que se passe-t-il si une réponse laisse penser à un danger\u00A0?", "Mira affiche aussitôt les numéros d'urgence et prévient votre clinicien si vous en avez relié un. SynQ n'est pas un service d'urgence\u00A0: si vous êtes en danger maintenant, appelez le {tn}."],
      ["Dans quelles langues puis-je répondre\u00A0?", "En anglais ou en arabe."],
    ],
  },
  lumina: {
    subtitle: "Un point quotidien de 30 secondes et un journal privé",
    lead: "Humeur, énergie, concentration, stress et sommeil\u00A0: cinq questions rapides par jour. Au fil des jours, Lumina montre votre plage habituelle pour que les changements ressortent.",
    book: ["Un mois,", "page par page."],
    goals: [["Marcher dix minutes", "Atteint"], ["Appeler un proche", "En partie"], ["Se coucher avant 23\u00A0h", "Manqué"]],
    parts: [
      ["Point quotidien", "Humeur, énergie, concentration, stress et sommeil\u00A0: cinq questions rapides, environ 30 secondes."],
      ["Journal", "Écrivez en anglais, en arabe ou les deux. L'IA de Lumina repère des thèmes et des émotions\u00A0; elle ne vous étiquette jamais."],
      ["Votre plage habituelle", "Vous, comparé à vous-même. Elle se dessine à mesure que vos points quotidiens s'accumulent."],
      ["Objectifs souples", "Atteint, en partie ou manqué\u00A0: chaque jour compte et aucun ne vous juge."],
      ["Résumé mensuel", "Les tendances, les thèmes et les objectifs du mois. Votre clinicien ne le voit que si vous activez le partage."],
    ],
    limits: {
      title: "Vos données, votre choix",
      body: "Lumina ne pose aucun diagnostic, ne vous compare pas aux autres et ne partage jamais votre journal sans votre consentement. Ce n'est pas un service d'urgence.",
    },
    faqTitle: ["Vos questions sur", "Lumina."],
    faq: [
      ["Qui peut lire mon journal\u00A0?", "Vous seul, par défaut. L'IA de Lumina lit vos notes pour repérer des thèmes et des émotions, pour votre propre suivi et pour les urgences. Votre clinicien voit ce que vous choisissez de partager, et vous pouvez changer d'avis à tout moment."],
      ["Qu'est-ce que ma plage habituelle\u00A0?", "La zone où se situent d'ordinaire vos points quotidiens. Lumina vous compare à vous-même, jamais aux autres. Tant qu'elle n'est pas dessinée, Lumina affiche simplement vos journées."],
      ["Que contient le résumé mensuel\u00A0?", "Les tendances du mois, les thèmes du journal et les objectifs, avec ce que les données peuvent et ne peuvent pas montrer."],
      ["Dois-je d'abord parler à Mira\u00A0?", "Oui, une seule fois. L'orientation de Mira prend environ deux minutes\u00A0; votre espace quotidien s'ouvre juste après."],
      ["Et si ce que j'écris laisse penser à un danger\u00A0?", "Lumina affiche les numéros d'urgence et prévient votre clinicien si vous en avez relié un. Si vous êtes en danger maintenant, appelez le {tn}."],
    ],
  },
  psy: {
    subtitle: "Ce qui a changé depuis la dernière consultation, et seulement ce que votre patient a choisi de partager",
    lead: "Un espace web pour les professionnels de santé habilités en Tunisie. Les patients vous choisissent. Vous voyez ce que chacun partage, ainsi que des alertes de sécurité avec leurs preuves.",
    share: {
      title: ["Votre patient", "tient le fil."],
      intro: "Essayez\u00A0: désactivez une catégorie, elle quitte le dossier.",
      items: ["Humeur", "Sommeil", "Médicaments", "Orientation"],
      off: "Non partagé par le patient",
      orientation: "Orientation Mira terminée",
      alerts: "Les alertes de sécurité vous parviennent toujours, quel que soit le partage.",
    },
    workspace: {
      title: ["Votre journée,", "déjà en ordre."],
      items: [
        ["Ma journée", "Séances, demandes et dossiers à relire."],
        ["Dossier patient", "Humeur, sommeil et séances sur une même courbe."],
        ["Alertes", "Ouverte, prise en charge, résolue\u00A0: chaque étape est datée."],
        ["Rapport hebdomadaire", "Vous le lisez d'abord, puis vous le diffusez au patient."],
      ],
    },
    limits: {
      title: "Un appui pour votre jugement, jamais un substitut",
      body: "L'Espace cliniciens ne pose pas de diagnostic, ne prescrit pas et ne conseille aucun traitement. La décision vous revient toujours. Ce n'est pas un service d'urgence.",
    },
    faqTitle: ["Les questions", "des cliniciens."],
    faq: [
      ["Qui peut déposer une candidature\u00A0?", "Les professionnels de santé habilités en Tunisie. L'équipe SynQ examine chaque candidature et répond par e-mail."],
      ["Que vois-je d'un patient\u00A0?", "Uniquement ce que ce patient a choisi de partager, ainsi que des alertes de sécurité avec les preuves qui les sous-tendent. Rien n'est partagé avant votre acceptation."],
      ["Comment les patients me trouvent-ils\u00A0?", "Ils choisissent leur clinicien et envoient une demande. Vous décidez qui rejoint votre file active."],
      ["L'espace suggère-t-il un diagnostic ou un traitement\u00A0?", "Non. Il signale des changements et compare chaque patient à sa propre plage habituelle. Leur lecture vous appartient."],
    ],
  },
};

const ar: AssistantsCopy = {
  help: "تحتاج مساعدة الآن؟ أرقام الطوارئ",
  others: "أيضاً في SynQ",
  mira: {
    subtitle: "محادثة أولى في دقيقتين، قبل لقائك بمختصك",
    lead: "مساعدة SynQ بالذكاء الاصطناعي لخطوتك الأولى: استبيان موجَّه مكتوب على شكل محادثة. تخرج بملخص تناقشه مع مختص. ميرا برنامج وليست شخصاً، ولا تشخّص.",
    ask: {
      title: ["سؤال واحد،", "كما تطرحه ميرا."],
      question: "كم مرة تخرج للمشي خلال الأسبوع؟",
      options: ["أبداً", "أحياناً", "كثيراً"],
      before: "اختر إجابة. هذا مثال: لا يُحفظ أي شيء.",
      after: "لا توجد إجابة خاطئة. تواصل ميرا هكذا نحو دقيقتين، ثم تسلّمك ملخصك.",
    },
    tools: {
      title: ["أسئلة مقتبسة من", "أدوات يستخدمها المختصون."],
      items: [
        ["ASRS v1.1", "مقياس التقييم الذاتي لفرط الحركة وتشتت الانتباه لدى البالغين"],
        ["MDQ", "استبيان اضطرابات المزاج، للاضطراب ثنائي القطب"],
        ["PQ-B", "استبيان العلامات المبكرة، النسخة المختصرة، للذهان"],
      ],
    },
    limits: {
      title: "توجيه، وليس تشخيصاً",
      body: "لا توصي ميرا بأي علاج ولا تحلّ محل المختص. وإن أشارت إجابة إلى خطر، تظهر أرقام الطوارئ فوراً.",
    },
    faqTitle: ["أسئلتك عن", "ميرا."],
    faq: [
      ["هل تقدّم ميرا تشخيصاً؟", "لا. تلخّص ميرا إجاباتك حسب كل مجال وتقترح خطوة تالية تناقشها. التشخيص من اختصاص مختص مرخّص فقط."],
      ["كم يستغرق ذلك؟", "نحو دقيقتين، مرة واحدة، عند بدايتك مع SynQ."],
      ["من يرى إجاباتي؟", "تُحفظ في حسابك وهي خاصة افتراضياً. لا يُشارَك ملخصك مع مختص إلا إن اخترت."],
      ["ماذا يحدث إن أشارت إجابة إلى خطر؟", "تعرض ميرا أرقام الطوارئ فوراً، وتنبّه مختصك إن كنت قد ربطت حسابك بمختص. SynQ ليست خدمة طوارئ: إن كنت في خطر الآن، اتصل بالرقم {tn}."],
      ["بأي لغة يمكنني الإجابة؟", "بالعربية أو الإنجليزية."],
    ],
  },
  lumina: {
    subtitle: "فحص يومي في 30 ثانية ومفكرة خاصة",
    lead: "المزاج والطاقة والتركيز والتوتر والنوم: خمسة أسئلة سريعة كل يوم. ومع مرور الأيام تُظهر لومينا نطاقك المعتاد فتبرز التغيّرات.",
    book: ["شهر كامل،", "صفحة بعد صفحة."],
    goals: [["المشي عشر دقائق", "منجز"], ["الاتصال بصديق", "جزئي"], ["النوم قبل الحادية عشرة ليلاً", "فائت"]],
    parts: [
      ["الفحص اليومي", "المزاج والطاقة والتركيز والتوتر والنوم: خمسة أسئلة سريعة في نحو 30 ثانية."],
      ["المفكرة", "اكتب بالعربية أو الإنجليزية أو بهما معاً. يستخرج الذكاء الاصطناعي في لومينا المواضيع والمشاعر، ولا يصنّفك أبداً."],
      ["نطاقك المعتاد", "أنت مقارنةً بنفسك. يتشكّل مع تراكم فحوصاتك."],
      ["أهداف مرنة", "منجزة أو جزئية أو فائتة: كل يوم يُحسب ولا حكم على أحد."],
      ["الملخص الشهري", "اتجاهات الشهر ومواضيعه وأهدافه. لا يراه مختصك إلا إن فعّلت المشاركة."],
    ],
    limits: {
      title: "بياناتك، وقرارك",
      body: "لا تشخّص لومينا، ولا تقارنك بغيرك، ولا تشارك مفكرتك دون موافقتك. وهي ليست خدمة طوارئ.",
    },
    faqTitle: ["أسئلتك عن", "لومينا."],
    faq: [
      ["من يستطيع قراءة مفكرتي؟", "أنت وحدك افتراضياً. يقرأ الذكاء الاصطناعي في لومينا مدخلاتك ليستخرج المواضيع والمشاعر، لمتابعتك الشخصية ولحالات الطوارئ. ويرى مختصك ما تختار مشاركته، ويمكنك تغيير ذلك في أي وقت."],
      ["ما هو نطاقي المعتاد؟", "المجال الذي تقع فيه فحوصاتك عادةً. تقارنك لومينا بنفسك، لا بغيرك. وإلى أن يتشكّل، تعرض لومينا أيامك ببساطة."],
      ["ماذا يتضمّن الملخص الشهري؟", "اتجاهات الشهر ومواضيع المفكرة والأهداف، مع ما تستطيع البيانات إظهاره وما لا تستطيع."],
      ["هل عليّ التحدث إلى ميرا أولاً؟", "نعم، مرة واحدة. يستغرق توجيه ميرا نحو دقيقتين، ثم تُفتح مساحتك اليومية مباشرة."],
      ["ماذا لو أشار ما أكتبه إلى خطر؟", "تعرض لومينا أرقام الطوارئ، وتنبّه مختصك إن كنت قد ربطت حسابك بمختص. وإن كنت في خطر الآن، اتصل بالرقم {tn}."],
    ],
  },
  psy: {
    subtitle: "ما تغيّر منذ الزيارة الأخيرة، وفقط ما اختار مريضك مشاركته",
    lead: "منصة ويب للمختصين المرخّصين في تونس. يختارك المرضى، وترى ما يشاركه كل منهم، مع تنبيهات السلامة وأدلتها.",
    share: {
      title: ["الخيط", "في يد مريضك."],
      intro: "جرّب: أوقف مشاركة فئة واحدة فتغادر الملف.",
      items: ["المزاج", "النوم", "الأدوية", "التوجيه"],
      off: "لم يشاركه المريض",
      orientation: "اكتمل توجيه ميرا",
      alerts: "تصلك تنبيهات السلامة دائماً، مهما كانت المشاركة.",
    },
    workspace: {
      title: ["يومك", "مرتّب من البداية."],
      items: [
        ["يومي", "الجلسات والطلبات وما ينتظر مراجعتك."],
        ["ملف المريض", "المزاج والنوم والجلسات على خط زمني واحد."],
        ["التنبيهات", "مفتوح، قيد المتابعة، تمّت معالجته: لكل خطوة تاريخها."],
        ["التقرير الأسبوعي", "تقرأه أنت أولاً، ثم تتيحه للمريض."],
      ],
    },
    limits: {
      title: "دعم للحكم السريري، لا بديل عنه",
      body: "لا يشخّص فضاء الأخصائيين ولا يصف دواءً ولا يوصي بعلاج. يبقى القرار لك دائماً. وهو ليس خدمة طوارئ.",
    },
    faqTitle: ["أسئلة", "المختصين."],
    faq: [
      ["من يمكنه تقديم طلب؟", "المختصون المرخّصون في تونس. يراجع فريق SynQ كل طلب ويرد بالبريد الإلكتروني."],
      ["ماذا أرى عن المريض؟", "فقط ما اختار ذلك المريض مشاركته، مع تنبيهات السلامة والأدلة التي وراءها. لا يُشارَك شيء قبل أن تقبل."],
      ["كيف يصل إليّ المرضى؟", "يختار المريض مختصه ويرسل طلباً. وأنت تقرر من ينضم إلى حالاتك."],
      ["هل يقترح تشخيصاً أو علاجاً؟", "لا. يرفع الإشارات ويقارن كل مريض بنطاقه المعتاد. أما قراءتها فهي عملك."],
    ],
  },
};

export const assistantsCopy: Record<SiteLang, AssistantsCopy> = { en, ar, fr };
