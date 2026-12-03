import { CONDITION_SLUGS, type ConditionSlug } from "@/lib/config/conditions";
import type { Lang } from "./config";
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

export const conditionsCopy: Record<Lang, ConditionsCopy> = { en, ar };
