import { CONDITION_SLUGS, type ConditionSlug } from "@/lib/config/conditions";
import type { SiteLang } from "./config";
import type { TrackId } from "./tracks";

export { CONDITION_SLUGS, type ConditionSlug };

/**
 * Copy of the per-condition pages (/care-paths/adhd …). The short description and the signs come from `tracksCopy`,
 * so they are written once. General information only: never a diagnosis, no figures, no treatment advice.
 * To be reviewed by a licensed clinician before it ships to production.
 */

export const CONDITION_TRACK: Record<ConditionSlug, TrackId> = {
  adhd: "adhd",
  "bipolar-disorder": "bipolar",
  psychosis: "psychosis",
};

export function isConditionSlug(value: string): value is ConditionSlug {
  return (CONDITION_SLUGS as readonly string[]).includes(value);
}

/** Public sources for further reading (English pages). */
export const CONDITION_SOURCES: Record<ConditionSlug, readonly { label: string; url: string }[]> = {
  adhd: [
    { label: "NIMH: Attention-Deficit/Hyperactivity Disorder", url: "https://www.nimh.nih.gov/health/topics/attention-deficit-hyperactivity-disorder-adhd" },
    { label: "NHS: ADHD in adults", url: "https://www.nhs.uk/conditions/adhd-adults/" },
  ],
  "bipolar-disorder": [
    { label: "WHO: Bipolar disorder", url: "https://www.who.int/news-room/fact-sheets/detail/bipolar-disorder" },
    { label: "NIMH: Bipolar disorder", url: "https://www.nimh.nih.gov/health/topics/bipolar-disorder" },
    { label: "NHS: Bipolar disorder", url: "https://www.nhs.uk/mental-health/conditions/bipolar-disorder/" },
  ],
  psychosis: [
    { label: "NIMH: Understanding psychosis", url: "https://www.nimh.nih.gov/health/publications/understanding-psychosis" },
    { label: "NHS: Psychosis", url: "https://www.nhs.uk/mental-health/conditions/psychosis/overview/" },
    { label: "WHO: Schizophrenia", url: "https://www.who.int/news-room/fact-sheets/detail/schizophrenia" },
  ],
};

export type ConditionCopy = {
  seo: { title: string; description: string };
  title: string;
  sections: readonly { title: string; body: string }[];
  faq: readonly { question: string; answer: string }[];
};

export type ConditionsUi = {
  allPaths: string;
  readMore: string;
  faqTitle: string;
  sourcesTitle: string;
  disclaimer: string;
  mira: string;
  help: string;
  others: string;
};

type ConditionsCopy = { ui: ConditionsUi; pages: Record<ConditionSlug, ConditionCopy> };

const en: ConditionsCopy = {
  ui: {
    allPaths: "All care paths",
    readMore: "Read more about each condition",
    faqTitle: "Common questions",
    sourcesTitle: "Sources and further reading",
    disclaimer: "General information, not a diagnosis or medical advice. Only a licensed professional can make a diagnosis.",
    mira: "Start an orientation with Mira",
    help: "Need help now? Emergency numbers",
    others: "Other care paths",
  },
  pages: {
    adhd: {
      seo: {
        title: "ADHD: signs, diagnosis and daily support",
        description: "What ADHD is, how it can show up in adults and young people, how it is assessed, and how daily support between appointments can help.",
      },
      title: "ADHD: signs, assessment and daily support",
      sections: [
        { title: "ADHD in daily life", body: "ADHD starts in childhood, though it may only be recognised later, and can continue into adult life. It may affect school, work, money and relationships, and it looks different from one person to the next: some are visibly restless, others mostly lose focus quietly." },
        { title: "How ADHD is assessed", body: "A qualified clinician looks at current difficulties, how long they have been present, including signs in childhood, whether they appear in more than one setting, and what else could explain them, such as sleep problems, anxiety or low mood. A questionnaire alone cannot diagnose ADHD." },
        { title: "When to talk to a professional", body: "Speak with a doctor or mental health professional if attention, restlessness or impulsiveness regularly get in the way of your studies, work or relationships, or if you notice this in your child." },
      ],
      faq: [
        { question: "Can adults have ADHD?", answer: "Yes. Many people continue to have symptoms as adults, and some are first assessed in adulthood." },
        { question: "Can an online test diagnose ADHD?", answer: "No. Screening tools can suggest that an assessment is worthwhile, but only a licensed professional can diagnose." },
        { question: "Does SynQ treat ADHD?", answer: "No. SynQ offers daily support between appointments. Diagnosis and treatment stay with your clinician." },
      ],
    },
    "bipolar-disorder": {
      seo: {
        title: "Bipolar disorder: signs, mood episodes and support",
        description: "What bipolar disorder is, the signs of high and low mood episodes, why sleep and routine matter, and when to speak with a professional.",
      },
      title: "Bipolar disorder: mood episodes, early signs and support",
      sections: [
        { title: "High and low episodes", body: "A manic or hypomanic episode brings unusually high or irritable mood and energy. A depressive episode brings low mood and loss of interest. Episodes differ in length and intensity, and many people have steadier periods between them." },
        { title: "Why sleep and routine matter", body: "Changes in sleep, activity and daily rhythm can come before a mood episode. Noticing them early, and sharing them with a clinician, can help you act sooner. Never change or stop a medicine without talking to your prescriber." },
        { title: "When to talk to a professional", body: "Speak with a doctor or psychiatrist if your mood swings far from your usual range or disrupts your life. If you think about harming yourself, or you or someone else is in danger, contact emergency services immediately." },
      ],
      faq: [
        { question: "Is bipolar disorder the same as mood swings?", answer: "No. Its episodes are marked changes in mood and energy that last and affect daily life, beyond ordinary ups and downs." },
        { question: "Can bipolar disorder be managed?", answer: "Yes. With professional care, which may include medicines and psychological support, many people manage it well." },
        { question: "Does SynQ predict episodes?", answer: "No. SynQ shows changes against your usual range so you can discuss them with your clinician. It does not predict or diagnose." },
      ],
    },
    psychosis: {
      seo: {
        title: "Psychosis: early signs, support and when to get help",
        description: "What psychosis is, early signs such as unusual experiences or beliefs, why early professional help matters, and where to turn in an emergency.",
      },
      title: "Psychosis: early signs, support and when to get help",
      sections: [
        { title: "What can lead to psychosis", body: "Psychosis is a set of experiences rather than a single illness. It can occur with schizophrenia, bipolar disorder or severe depression, and can also be linked to substances, lack of sleep or a physical illness." },
        { title: "Why early help matters", body: "Early assessment and steady care are linked to better recovery. Changes such as pulling away from others, trouble sleeping, difficulty thinking clearly or growing suspicion are worth discussing with a professional." },
        { title: "When it is urgent", body: "If someone is in danger, talks about suicide or about harming themselves or others, hears voices telling them to cause harm, or cannot look after themselves, contact emergency services immediately. Stay calm, listen, and do not argue about what they experience." },
      ],
      faq: [
        { question: "Is psychosis the same as schizophrenia?", answer: "No. Psychosis can happen in several conditions; schizophrenia is one of them." },
        { question: "Can people recover from psychosis?", answer: "Many people recover or improve greatly, especially with early and continued care." },
        { question: "Can SynQ help in a crisis?", answer: "No. SynQ is not an emergency service. Contact local emergency services; the numbers are on the help page." },
      ],
    },
  },
};

const ar: ConditionsCopy = {
  ui: {
    allPaths: "كل مسارات الرعاية",
    readMore: "اقرأ المزيد عن كل حالة",
    faqTitle: "أسئلة شائعة",
    sourcesTitle: "المصادر وقراءات إضافية (بالإنجليزية)",
    disclaimer: "معلومات عامة، وليست تشخيصاً ولا نصيحة طبية. التشخيص من اختصاص مختص مرخّص فقط.",
    mira: "ابدأ التوجيه مع ميرا",
    help: "تحتاج مساعدة الآن؟ أرقام الطوارئ",
    others: "مسارات رعاية أخرى",
  },
  pages: {
    adhd: {
      seo: {
        title: "فرط الحركة وتشتت الانتباه: العلامات والتقييم والدعم",
        description: "ما هو اضطراب فرط الحركة وتشتت الانتباه، وكيف يظهر لدى البالغين والصغار، وكيف يُقيَّم، وكيف يساعد الدعم اليومي بين المواعيد.",
      },
      title: "فرط الحركة وتشتت الانتباه: العلامات والتقييم والدعم اليومي",
      sections: [
        { title: "في الحياة اليومية", body: "يبدأ الاضطراب في الطفولة، وقد لا يُكتشف إلا لاحقاً، ويمكن أن يستمر بعد البلوغ. قد يؤثر في الدراسة والعمل والمال والعلاقات، ويختلف من شخص إلى آخر: بعضهم تظهر عليه الحركة الزائدة، وآخرون يفقدون تركيزهم بصمت." },
        { title: "كيف يتم التقييم", body: "ينظر المختص المؤهل في الصعوبات الحالية ومدة وجودها، بما في ذلك علاماتها في الطفولة، وهل تظهر في أكثر من بيئة، وما الذي قد يفسّرها أيضاً، مثل مشكلات النوم أو القلق أو انخفاض المزاج. لا يكفي استبيان وحده للتشخيص." },
        { title: "متى تتحدث مع مختص", body: "تحدث مع طبيب أو مختص في الصحة النفسية إذا كانت صعوبة الانتباه أو كثرة الحركة أو الاندفاع تعيق دراستك أو عملك أو علاقاتك بانتظام، أو إذا لاحظت ذلك لدى طفلك." },
      ],
      faq: [
        { question: "هل يصيب فرط الحركة وتشتت الانتباه البالغين؟", answer: "نعم. تستمر الأعراض لدى كثيرين بعد البلوغ، وبعضهم يُقيَّم لأول مرة وهو بالغ." },
        { question: "هل يشخّص اختبار على الإنترنت فرط الحركة وتشتت الانتباه؟", answer: "لا. قد تشير أدوات الفحص إلى أن التقييم مفيد، لكن التشخيص من اختصاص مختص مرخّص فقط." },
        { question: "هل تعالج SynQ فرط الحركة وتشتت الانتباه؟", answer: "لا. تقدّم SynQ دعماً يومياً بين المواعيد، ويبقى التشخيص والعلاج لدى مختصك." },
      ],
    },
    "bipolar-disorder": {
      seo: {
        title: "الاضطراب ثنائي القطب: العلامات ونوبات المزاج والدعم",
        description: "ما هو الاضطراب ثنائي القطب، وعلامات نوبات المزاج المرتفع والمنخفض، وأهمية النوم والروتين، ومتى تتحدث مع مختص.",
      },
      title: "الاضطراب ثنائي القطب: نوبات المزاج والعلامات المبكرة والدعم",
      sections: [
        { title: "النوبات المرتفعة والمنخفضة", body: "تجلب نوبة الهوس أو الهوس الخفيف ارتفاعاً غير معتاد في المزاج أو التهيّج وفي الطاقة. وتجلب نوبة الاكتئاب مزاجاً منخفضاً وفقداناً للاهتمام. تختلف النوبات في مدتها وشدتها، ويمرّ كثيرون بفترات أهدأ بينها." },
        { title: "لماذا يهم النوم والروتين", body: "قد تسبق نوبةَ المزاج تغيّراتٌ في النوم والنشاط وإيقاع اليوم. ملاحظتها مبكراً ومشاركتها مع المختص تساعد على التصرف أسرع. لا تغيّر دواءً أو توقفه دون الرجوع إلى طبيبك." },
        { title: "متى تتحدث مع مختص", body: "تحدث مع طبيب أو طبيب نفسي إذا ابتعد مزاجك كثيراً عن نطاقك المعتاد أو أربك حياتك. وإذا راودتك أفكار بإيذاء نفسك، أو كنت أنت أو غيرك في خطر، فاتصل بالطوارئ فوراً." },
      ],
      faq: [
        { question: "هل الاضطراب ثنائي القطب مجرد تقلّب في المزاج؟", answer: "لا. نوباته تغيّرات واضحة في المزاج والطاقة تستمر وتؤثر في الحياة اليومية، وتتجاوز التقلبات العادية." },
        { question: "هل يمكن التحكم في الاضطراب ثنائي القطب؟", answer: "نعم. مع الرعاية المتخصصة، التي قد تشمل الأدوية والدعم النفسي، يتحكم فيه كثيرون بشكل جيد." },
        { question: "هل تتنبأ SynQ بنوبات الاضطراب ثنائي القطب؟", answer: "لا. تعرض SynQ التغيّرات مقارنةً بنطاقك المعتاد لتناقشها مع مختصك، ولا تتنبأ ولا تشخّص." },
      ],
    },
    psychosis: {
      seo: {
        title: "الذهان: العلامات المبكرة والدعم ومتى تطلب المساعدة",
        description: "ما هو الذهان، وعلاماته المبكرة مثل التجارب أو المعتقدات غير المعتادة، ولماذا تهم المساعدة المبكرة، وإلى أين تتجه في الطوارئ.",
      },
      title: "الذهان: العلامات المبكرة والدعم ومتى تطلب المساعدة",
      sections: [
        { title: "ما الذي قد يؤدي إلى الذهان", body: "الذهان مجموعة من التجارب وليس مرضاً واحداً. قد يظهر مع الفصام أو الاضطراب ثنائي القطب أو الاكتئاب الشديد، وقد يرتبط أيضاً بالمواد المؤثرة أو قلة النوم أو مرض جسدي." },
        { title: "لماذا تهم المساعدة المبكرة", body: "يرتبط التقييم المبكر والرعاية المنتظمة بتعافٍ أفضل. تغيّرات مثل الانعزال واضطراب النوم وصعوبة التفكير بوضوح وازدياد الشك تستحق مناقشتها مع مختص." },
        { title: "متى تكون الحالة عاجلة", body: "إذا كان أحدهم في خطر، أو يتحدث عن الانتحار أو إيذاء نفسه أو غيره، أو يسمع أصواتاً تأمره بالإيذاء، أو لا يستطيع الاعتناء بنفسه، فاتصل بالطوارئ فوراً. ابقَ هادئاً وأنصت ولا تجادله في ما يعيشه." },
      ],
      faq: [
        { question: "هل الذهان هو الفصام نفسه؟", answer: "لا. قد يحدث الذهان في عدة حالات، والفصام واحدة منها." },
        { question: "هل يمكن التعافي من الذهان؟", answer: "يتعافى كثيرون أو يتحسنون كثيراً، خاصةً مع الرعاية المبكرة والمستمرة." },
        { question: "هل تساعد SynQ في الأزمات؟", answer: "لا. SynQ ليست خدمة طوارئ. اتصل بالطوارئ المحلية، وتجد الأرقام في صفحة المساعدة." },
      ],
    },
  },
};

const fr: ConditionsCopy = {
  ui: {
    allPaths: "Tous les parcours de soins",
    readMore: "En savoir plus sur chaque condition",
    faqTitle: "Questions fréquentes",
    sourcesTitle: "Sources et lectures complémentaires",
    disclaimer: "Informations générales, ni diagnostic ni avis médical. Seul un professionnel de santé habilité peut poser un diagnostic.",
    mira: "Commencer une orientation avec Mira",
    help: "Besoin d'aide maintenant ? Numéros d'urgence",
    others: "Autres parcours de soins",
  },
  pages: {
    adhd: {
      seo: {
        title: "TDAH : signes, diagnostic et soutien au quotidien",
        description: "Ce qu'est le TDAH, ses manifestations chez l'adulte et le jeune, comment il est évalué et en quoi un soutien quotidien entre les rendez-vous peut aider.",
      },
      title: "TDAH : signes, évaluation et soutien au quotidien",
      sections: [
        { title: "Le TDAH au quotidien", body: "Le TDAH débute dans l'enfance, même s'il n'est parfois reconnu que plus tard, et peut se poursuivre à l'âge adulte. Il peut influer sur l'école, le travail, l'argent et les relations, et il diffère d'une personne à l'autre : certaines sont visiblement agitées, d'autres perdent surtout leur concentration en silence." },
        { title: "Comment le TDAH est évalué", body: "Un clinicien qualifié examine les difficultés actuelles, depuis combien de temps elles existent, y compris les signes dans l'enfance, si elles apparaissent dans plusieurs contextes, et ce qui pourrait d'autre les expliquer, comme des troubles du sommeil, de l'anxiété ou une humeur basse. Un questionnaire seul ne permet pas de diagnostiquer un TDAH." },
        { title: "Quand en parler à un professionnel", body: "Parlez-en à un médecin ou à un professionnel de la santé mentale si l'attention, l'agitation ou l'impulsivité gênent régulièrement vos études, votre travail ou vos relations, ou si vous le remarquez chez votre enfant." },
      ],
      faq: [
        { question: "Un adulte peut-il avoir un TDAH ?", answer: "Oui. Beaucoup de personnes gardent des symptômes à l'âge adulte, et certaines sont évaluées pour la première fois à l'âge adulte." },
        { question: "Un test en ligne peut-il diagnostiquer un TDAH ?", answer: "Non. Les outils de dépistage peuvent indiquer qu'une évaluation est utile, mais seul un professionnel de santé habilité peut poser un diagnostic." },
        { question: "SynQ traite-t-il le TDAH ?", answer: "Non. SynQ offre un soutien quotidien entre les rendez-vous. Le diagnostic et le traitement restent du ressort de votre clinicien." },
      ],
    },
    "bipolar-disorder": {
      seo: {
        title: "Trouble bipolaire : signes, épisodes d'humeur et soutien",
        description: "Ce qu'est le trouble bipolaire, les signes des épisodes d'humeur haute et basse, l'importance du sommeil et de la routine, et quand consulter.",
      },
      title: "Trouble bipolaire : épisodes d'humeur, signes précoces et soutien",
      sections: [
        { title: "Épisodes hauts et bas", body: "Un épisode maniaque ou hypomaniaque s'accompagne d'une humeur et d'une énergie inhabituellement élevées ou irritables. Un épisode dépressif s'accompagne d'une humeur basse et d'une perte d'intérêt. Les épisodes varient en durée et en intensité, et beaucoup de personnes connaissent des périodes plus stables entre eux." },
        { title: "Pourquoi le sommeil et la routine comptent", body: "Des changements dans le sommeil, l'activité et le rythme de la journée peuvent précéder un épisode d'humeur. Les repérer tôt et les partager avec un clinicien peut vous aider à agir plus vite. Ne modifiez ni n'arrêtez jamais un médicament sans en parler à votre prescripteur." },
        { title: "Quand en parler à un professionnel", body: "Parlez-en à un médecin ou à un psychiatre si votre humeur s'éloigne beaucoup de votre plage habituelle ou bouleverse votre vie. Si vous pensez à vous faire du mal, ou si vous ou quelqu'un d'autre êtes en danger, appelez immédiatement les services d'urgence." },
      ],
      faq: [
        { question: "Le trouble bipolaire, est-ce la même chose que des sautes d'humeur ?", answer: "Non. Ses épisodes sont des changements marqués d'humeur et d'énergie, qui durent et affectent la vie quotidienne, au-delà des hauts et des bas ordinaires." },
        { question: "Le trouble bipolaire peut-il être pris en charge ?", answer: "Oui. Avec des soins professionnels, qui peuvent inclure des médicaments et un soutien psychologique, beaucoup de personnes le gèrent bien." },
        { question: "SynQ prédit-il les épisodes ?", answer: "Non. SynQ montre les changements par rapport à votre plage habituelle pour que vous puissiez en parler avec votre clinicien. Il ne prédit ni ne diagnostique." },
      ],
    },
    psychosis: {
      seo: {
        title: "Psychose : signes précoces, soutien et quand demander de l'aide",
        description: "Ce qu'est la psychose, ses signes précoces (expériences ou croyances inhabituelles), l'importance d'une aide précoce et où s'adresser en urgence.",
      },
      title: "Psychose : signes précoces, soutien et quand demander de l'aide",
      sections: [
        { title: "Ce qui peut conduire à la psychose", body: "La psychose est un ensemble d'expériences plutôt qu'une maladie unique. Elle peut survenir avec la schizophrénie, le trouble bipolaire ou une dépression sévère, et peut aussi être liée à des substances, au manque de sommeil ou à une maladie physique." },
        { title: "Pourquoi une aide précoce compte", body: "Une évaluation précoce et des soins réguliers sont associés à un meilleur rétablissement. Des changements comme le repli sur soi, des troubles du sommeil, des difficultés à penser clairement ou une méfiance croissante méritent d'être abordés avec un professionnel." },
        { title: "Quand c'est urgent", body: "Si une personne est en danger, parle de suicide ou de se faire du mal ou d'en faire à autrui, entend des voix qui lui ordonnent de nuire, ou ne peut plus prendre soin d'elle-même, appelez immédiatement les services d'urgence. Restez calme, écoutez, et ne discutez pas de ce qu'elle vit." },
      ],
      faq: [
        { question: "La psychose, est-ce la même chose que la schizophrénie ?", answer: "Non. La psychose peut survenir dans plusieurs conditions ; la schizophrénie en est une." },
        { question: "Peut-on se rétablir d'une psychose ?", answer: "Beaucoup de personnes se rétablissent ou s'améliorent nettement, surtout avec des soins précoces et continus." },
        { question: "SynQ peut-il aider en cas de crise ?", answer: "Non. SynQ n'est pas un service d'urgence. Contactez les services d'urgence locaux ; les numéros figurent sur la page d'aide." },
      ],
    },
  },
};

export const conditionsCopy: Record<SiteLang, ConditionsCopy> = { en, ar, fr };
