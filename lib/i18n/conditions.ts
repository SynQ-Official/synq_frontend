import { CONDITION_SLUGS, type ConditionSlug } from "@/lib/config/conditions";
import type { SiteLang } from "./config";

export { CONDITION_SLUGS, type ConditionSlug };

/**
 * Copy of the three condition pages (/care-paths/adhd …): what each condition is, how it can show up and what the daily
 * space adds for it. General information only: never a diagnosis, no figures, no treatment advice.
 * To be reviewed by a licensed clinician before it ships to production.
 */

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

/** A heading in two tones: ink, then the accent. */
type Heading = readonly [lead: string, accent: string];
type Passage = { title: string; body: string };

export type ConditionCopy = {
  seo: { title: string; description: string };
  /** The h1 is the name, then the subtitle. */
  name: string;
  subtitle: string;
  /** What it is, in two or three plain sentences. */
  what: string;
  signsTitle: Heading;
  signs: readonly string[];
  sections: readonly Passage[];
  /** When to see a professional, or when it is urgent. */
  seek: Passage;
  /** What the daily space adds for this condition. */
  leansTitle: Heading;
  leans: readonly { name: string; body: string }[];
  faqTitle: Heading;
  faq: readonly { question: string; answer: string }[];
};

export type ConditionsUi = {
  paths: string;
  sourcesTitle: string;
  disclaimer: string;
  mira: string;
  help: string;
  others: string;
  start: { titleA: string; titleB: string; body: string };
};

type ConditionsCopy = { ui: ConditionsUi; pages: Record<ConditionSlug, ConditionCopy> };

const en: ConditionsCopy = {
  ui: {
    paths: "Care paths",
    sourcesTitle: "Sources and further reading",
    disclaimer: "General information, not a diagnosis or medical advice. Only a licensed professional can make a diagnosis.",
    mira: "Start an orientation with Mira",
    help: "Need help now? Emergency numbers",
    others: "Other care paths",
    start: {
      titleA: "Start with",
      titleB: "a conversation.",
      body: "Mira walks you through everyday situations and quick questions, then suggests a care path to discuss with your clinician. Mira is software: it orients, it never diagnoses.",
    },
  },
  pages: {
    adhd: {
      seo: {
        title: "ADHD: signs, diagnosis and daily support",
        description: "What ADHD is, how it can show up in adults and young people, how it is assessed, and how daily support between appointments can help.",
      },
      name: "ADHD",
      subtitle: "Signs, assessment and daily support",
      what: "A difference in how attention, activity and impulses are regulated. It has nothing to do with effort or intelligence: the hard part is usually starting, staying with a task and keeping track of time.",
      signsTitle: ["Signs", "of ADHD."],
      signs: [
        "Starting a task is hard, even one that matters",
        "Time, steps and objects slip away",
        "A restless body or a mind that keeps jumping",
        "Long, intense focus on what truly interests you",
      ],
      sections: [
        {
          title: "ADHD in daily life",
          body: "ADHD starts in childhood, though it may only be recognised later, and can continue into adult life. It may affect school, work, money and relationships, and it looks different from one person to the next: some are visibly restless, others mostly lose focus quietly.",
        },
        {
          title: "How ADHD is assessed",
          body: "A qualified clinician looks at current difficulties, how long they have been present, including signs in childhood, whether they appear in more than one setting, and what else could explain them, such as sleep problems, anxiety or low mood. A questionnaire alone cannot diagnose ADHD.",
        },
      ],
      seek: {
        title: "When to talk to a professional",
        body: "Speak with a doctor or mental health professional if attention, restlessness or impulsiveness regularly get in the way of your studies, work or relationships, or if you notice this in your child.",
      },
      leansTitle: ["What SynQ adds", "for ADHD."],
      leans: [
        {
          name: "Spark",
          body: "Write one thing; it comes back as tiny steps to tick off, beside a short focus timer.",
        },
        {
          name: "Focus and energy",
          body: "The check-in follows both, so a scattered week is visible early.",
        },
        {
          name: "Short exercises",
          body: "Focus sprints and box breathing, a few minutes each.",
        },
      ],
      faqTitle: ["Common questions", "about ADHD."],
      faq: [
        {
          question: "Can adults have ADHD?",
          answer: "Yes. Many people continue to have symptoms as adults, and some are first assessed in adulthood.",
        },
        {
          question: "Can an online test diagnose ADHD?",
          answer: "No. Screening tools can suggest that an assessment is worthwhile, but only a licensed professional can diagnose.",
        },
        {
          question: "Does SynQ treat ADHD?",
          answer: "No. SynQ offers daily support between appointments. Diagnosis and treatment stay with your clinician.",
        },
      ],
    },
    "bipolar-disorder": {
      seo: {
        title: "Bipolar disorder: signs, mood episodes and support",
        description: "What bipolar disorder is, the signs of high and low mood episodes, why sleep and routine matter, and when to speak with a professional.",
      },
      name: "Bipolar disorder",
      subtitle: "Mood episodes, early signs and support",
      what: "Stretches of unusually high energy and stretches of low mood, with steadier periods between them. Sleep and routine are often the first things to move, sometimes days before the mood does.",
      signsTitle: ["Signs of", "bipolar disorder."],
      signs: [
        "Little sleep without feeling tired",
        "Racing thoughts, big plans, quick spending",
        "Weeks of low energy and a flat mood",
        "A mood that changes faster than the day does",
      ],
      sections: [
        {
          title: "High and low episodes",
          body: "A manic or hypomanic episode brings unusually high or irritable mood and energy. A depressive episode brings low mood and loss of interest. Episodes differ in length and intensity, and many people have steadier periods between them.",
        },
        {
          title: "Why sleep and routine matter",
          body: "Changes in sleep, activity and daily rhythm can come before a mood episode. Noticing them early, and sharing them with a clinician, can help you act sooner. Never change or stop a medicine without talking to your prescriber.",
        },
      ],
      seek: {
        title: "When to talk to a professional",
        body: "Speak with a doctor or psychiatrist if your mood swings far from your usual range or disrupts your life. If you think about harming yourself, or you or someone else is in danger, contact emergency services immediately.",
      },
      leansTitle: ["What SynQ adds", "for bipolar disorder."],
      leans: [
        {
          name: "Sleep and rhythm",
          body: "Hours slept, mood and energy are read against your usual range, not an average.",
        },
        {
          name: "Early changes",
          body: "When your sleep, mood or energy moves outside your usual range, you see a gentle note to discuss with your clinician. If it suggests a serious risk, you see emergency numbers, and your clinician is alerted if you have connected one.",
        },
        {
          name: "Reading library",
          body: "Short articles from WHO, NIMH, NICE and the NHS, at your pace.",
        },
      ],
      faqTitle: ["Common questions", "about bipolar disorder."],
      faq: [
        {
          question: "Is bipolar disorder the same as mood swings?",
          answer: "No. Its episodes are marked changes in mood and energy that last and affect daily life, beyond ordinary ups and downs.",
        },
        {
          question: "Can bipolar disorder be managed?",
          answer: "Yes. With professional care, which may include medicines and psychological support, many people manage it well.",
        },
        {
          question: "Does SynQ predict episodes?",
          answer: "No. SynQ shows changes against your usual range so you can discuss them with your clinician. It does not predict or diagnose.",
        },
      ],
    },
    psychosis: {
      seo: {
        title: "Psychosis: early signs, support and when to get help",
        description: "What psychosis is, early signs such as unusual experiences or beliefs, why early professional help matters, and where to turn in an emergency.",
      },
      name: "Psychosis",
      subtitle: "Early signs, support and when to get help",
      what: "In psychosis, some of what you see, hear or believe is no longer shared by those around you. Schizophrenia is one condition where it can return. Steady, early support makes a real difference.",
      signsTitle: ["Signs", "of psychosis."],
      signs: [
        "Hearing or seeing things others do not",
        "Strong beliefs, or a sense of being watched",
        "Thoughts that feel jumbled or hard to follow",
        "Pulling back, sleeping badly, less energy for daily tasks",
      ],
      sections: [
        {
          title: "What can lead to psychosis",
          body: "Psychosis is a set of experiences rather than a single illness. It can occur with schizophrenia, bipolar disorder or severe depression, and can also be linked to substances, lack of sleep or a physical illness.",
        },
        {
          title: "Why early help matters",
          body: "Early assessment and steady care are linked to better recovery. Changes such as pulling away from others, trouble sleeping, difficulty thinking clearly or growing suspicion are worth discussing with a professional.",
        },
      ],
      seek: {
        title: "When it is urgent",
        body: "If someone is in danger, talks about suicide or about harming themselves or others, hears voices telling them to cause harm, or cannot look after themselves, contact emergency services immediately. Stay calm, listen, and do not argue about what they experience.",
      },
      leansTitle: ["What SynQ adds", "for psychosis."],
      leans: [
        {
          name: "A quiet space",
          body: "No drifting motion and no pressure: the screens only fade, and nothing asks for speed.",
        },
        {
          name: "Grounding",
          body: "The 5-4-3-2-1 exercise brings attention back to the room you are in.",
        },
        {
          name: "A private journal",
          body: "Yours by default: your clinician sees only what you choose to share. One exception: if something you log or write suggests you may be in danger, you see emergency numbers, and your clinician is alerted if you have connected one.",
        },
      ],
      faqTitle: ["Common questions", "about psychosis."],
      faq: [
        {
          question: "Is psychosis the same as schizophrenia?",
          answer: "No. Psychosis can happen in several conditions; schizophrenia is one of them.",
        },
        {
          question: "Can people recover from psychosis?",
          answer: "Many people recover or improve greatly, especially with early and continued care.",
        },
        {
          question: "Can SynQ help in a crisis?",
          answer: "No. SynQ is not an emergency service. Contact local emergency services; the numbers are on the help page.",
        },
      ],
    },
  },
};

const ar: ConditionsCopy = {
  ui: {
    paths: "مسارات الرعاية",
    sourcesTitle: "المصادر وقراءات إضافية (بالإنجليزية)",
    disclaimer: "معلومات عامة، وليست تشخيصاً ولا نصيحة طبية. التشخيص من اختصاص مختص مرخّص فقط.",
    mira: "ابدأ التوجيه مع ميرا",
    help: "تحتاج مساعدة الآن؟ أرقام الطوارئ",
    others: "مسارات رعاية أخرى",
    start: {
      titleA: "ابدأ",
      titleB: "بمحادثة.",
      body: "تمرّ معك ميرا على مواقف يومية وأسئلة سريعة، ثم تقترح مسار رعاية تناقشه مع مختصك. ميرا برنامج: توجّه ولا تشخّص أبدًا.",
    },
  },
  pages: {
    adhd: {
      seo: {
        title: "فرط الحركة وتشتت الانتباه: العلامات والتقييم والدعم",
        description: "ما هو اضطراب فرط الحركة وتشتت الانتباه، وكيف يظهر لدى البالغين والصغار، وكيف يُقيَّم، وكيف يساعد الدعم اليومي بين المواعيد.",
      },
      name: "فرط الحركة وتشتت الانتباه",
      subtitle: "العلامات والتقييم والدعم اليومي",
      what: "اختلاف في تنظيم الانتباه والنشاط والاندفاع. لا علاقة له بالجهد أو الذكاء: الصعوبة غالبًا في البدء، والبقاء مع المهمة، وتتبّع الوقت.",
      signsTitle: ["علامات", "فرط الحركة وتشتت الانتباه."],
      signs: [
        "صعوبة في بدء مهمة، حتى المهمة المهمة",
        "يضيع الوقت والخطوات والأغراض",
        "جسد لا يهدأ أو عقل يقفز من فكرة إلى أخرى",
        "تركيز طويل وعميق على ما يثير اهتمامك حقًا",
      ],
      sections: [
        {
          title: "في الحياة اليومية",
          body: "يبدأ الاضطراب في الطفولة، وقد لا يُكتشف إلا لاحقاً، ويمكن أن يستمر بعد البلوغ. قد يؤثر في الدراسة والعمل والمال والعلاقات، ويختلف من شخص إلى آخر: بعضهم تظهر عليه الحركة الزائدة، وآخرون يفقدون تركيزهم بصمت.",
        },
        {
          title: "كيف يتم التقييم",
          body: "ينظر المختص المؤهل في الصعوبات الحالية ومدة وجودها، بما في ذلك علاماتها في الطفولة، وهل تظهر في أكثر من بيئة، وما الذي قد يفسّرها أيضاً، مثل مشكلات النوم أو القلق أو انخفاض المزاج. لا يكفي استبيان وحده للتشخيص.",
        },
      ],
      seek: {
        title: "متى تتحدث مع مختص",
        body: "تحدث مع طبيب أو مختص في الصحة النفسية إذا كانت صعوبة الانتباه أو كثرة الحركة أو الاندفاع تعيق دراستك أو عملك أو علاقاتك بانتظام، أو إذا لاحظت ذلك لدى طفلك.",
      },
      leansTitle: ["ما تضيفه SynQ", "لفرط الحركة."],
      leans: [
        {
          name: "سبارك",
          body: "اكتب شيئًا واحدًا، فيعود إليك خطواتٍ صغيرة تضع عليها علامة، بجانب مؤقت تركيز قصير.",
        },
        {
          name: "التركيز والطاقة",
          body: "يتابعهما الفحص اليومي، فيظهر الأسبوع المشتَّت مبكرًا.",
        },
        { name: "تمارين قصيرة", body: "جولات تركيز وتنفّس مربّع، بضع دقائق لكلٍّ منها." },
      ],
      faqTitle: ["أسئلة شائعة", "عن فرط الحركة."],
      faq: [
        {
          question: "هل يصيب فرط الحركة وتشتت الانتباه البالغين؟",
          answer: "نعم. تستمر الأعراض لدى كثيرين بعد البلوغ، وبعضهم يُقيَّم لأول مرة وهو بالغ.",
        },
        {
          question: "هل يشخّص اختبار على الإنترنت فرط الحركة وتشتت الانتباه؟",
          answer: "لا. قد تشير أدوات الفحص إلى أن التقييم مفيد، لكن التشخيص من اختصاص مختص مرخّص فقط.",
        },
        {
          question: "هل تعالج SynQ فرط الحركة وتشتت الانتباه؟",
          answer: "لا. تقدّم SynQ دعماً يومياً بين المواعيد، ويبقى التشخيص والعلاج لدى مختصك.",
        },
      ],
    },
    "bipolar-disorder": {
      seo: {
        title: "الاضطراب ثنائي القطب: العلامات ونوبات المزاج والدعم",
        description: "ما هو الاضطراب ثنائي القطب، وعلامات نوبات المزاج المرتفع والمنخفض، وأهمية النوم والروتين، ومتى تتحدث مع مختص.",
      },
      name: "الاضطراب ثنائي القطب",
      subtitle: "نوبات المزاج والعلامات المبكرة والدعم",
      what: "فترات من الطاقة المرتفعة على غير المعتاد وفترات من المزاج المنخفض، تتخللها فترات أهدأ. غالبًا ما يتحرك النوم والروتين أولًا، وأحيانًا قبل المزاج بأيام.",
      signsTitle: ["علامات", "الاضطراب ثنائي القطب."],
      signs: [
        "نوم قليل دون شعور بالتعب",
        "أفكار متسارعة وخطط كبيرة وإنفاق سريع",
        "أسابيع من الطاقة المنخفضة والمزاج المسطّح",
        "مزاج يتغيّر أسرع من اليوم نفسه",
      ],
      sections: [
        {
          title: "النوبات المرتفعة والمنخفضة",
          body: "تجلب نوبة الهوس أو الهوس الخفيف ارتفاعاً غير معتاد في المزاج أو التهيّج وفي الطاقة. وتجلب نوبة الاكتئاب مزاجاً منخفضاً وفقداناً للاهتمام. تختلف النوبات في مدتها وشدتها، ويمرّ كثيرون بفترات أهدأ بينها.",
        },
        {
          title: "لماذا يهم النوم والروتين",
          body: "قد تسبق نوبةَ المزاج تغيّراتٌ في النوم والنشاط وإيقاع اليوم. ملاحظتها مبكراً ومشاركتها مع المختص تساعد على التصرف أسرع. لا تغيّر دواءً أو توقفه دون الرجوع إلى طبيبك.",
        },
      ],
      seek: {
        title: "متى تتحدث مع مختص",
        body: "تحدث مع طبيب أو طبيب نفسي إذا ابتعد مزاجك كثيراً عن نطاقك المعتاد أو أربك حياتك. وإذا راودتك أفكار بإيذاء نفسك، أو كنت أنت أو غيرك في خطر، فاتصل بالطوارئ فوراً.",
      },
      leansTitle: ["ما تضيفه SynQ", "لثنائي القطب."],
      leans: [
        {
          name: "النوم والإيقاع",
          body: "تُقرأ ساعات النوم والمزاج والطاقة مقارنةً بنطاقك المعتاد، لا بمتوسط عام.",
        },
        {
          name: "تغيّرات مبكرة",
          body: "حين يخرج نومك أو مزاجك أو طاقتك عن نطاقك المعتاد، تظهر لك ملاحظة لطيفة تناقشها مع مختصك. وإن أشار ذلك إلى خطر جدي، ترى أرقام الطوارئ، ويُنبَّه مختصك إن كنت قد ربطت حسابك به.",
        },
        {
          name: "مكتبة القراءة",
          body: "مقالات قصيرة من منظمة الصحة العالمية وNIMH وNICE وNHS، بوتيرتك.",
        },
      ],
      faqTitle: ["أسئلة شائعة", "عن ثنائي القطب."],
      faq: [
        {
          question: "هل الاضطراب ثنائي القطب مجرد تقلّب في المزاج؟",
          answer: "لا. نوباته تغيّرات واضحة في المزاج والطاقة تستمر وتؤثر في الحياة اليومية، وتتجاوز التقلبات العادية.",
        },
        {
          question: "هل يمكن التحكم في الاضطراب ثنائي القطب؟",
          answer: "نعم. مع الرعاية المتخصصة، التي قد تشمل الأدوية والدعم النفسي، يتحكم فيه كثيرون بشكل جيد.",
        },
        {
          question: "هل تتنبأ SynQ بنوبات الاضطراب ثنائي القطب؟",
          answer: "لا. تعرض SynQ التغيّرات مقارنةً بنطاقك المعتاد لتناقشها مع مختصك، ولا تتنبأ ولا تشخّص.",
        },
      ],
    },
    psychosis: {
      seo: {
        title: "الذهان: العلامات المبكرة والدعم ومتى تطلب المساعدة",
        description: "ما هو الذهان، وعلاماته المبكرة مثل التجارب أو المعتقدات غير المعتادة، ولماذا تهم المساعدة المبكرة، وإلى أين تتجه في الطوارئ.",
      },
      name: "الذهان",
      subtitle: "العلامات المبكرة والدعم ومتى تطلب المساعدة",
      what: "في الذهان يصبح بعض ما تراه أو تسمعه أو تعتقده غير مشترك مع من حولك. الفصام إحدى الحالات التي قد يعود فيها. والدعم المبكر المنتظم يصنع فرقًا حقيقيًا.",
      signsTitle: ["علامات", "الذهان."],
      signs: [
        "سماع أو رؤية ما لا يراه الآخرون",
        "قناعات قوية، أو شعور بأنك مراقَب",
        "أفكار مشوّشة يصعب تتبّعها",
        "انسحاب ونوم سيّئ وطاقة أقل للمهام اليومية",
      ],
      sections: [
        {
          title: "ما الذي قد يؤدي إلى الذهان",
          body: "الذهان مجموعة من التجارب وليس مرضاً واحداً. قد يظهر مع الفصام أو الاضطراب ثنائي القطب أو الاكتئاب الشديد، وقد يرتبط أيضاً بالمواد المؤثرة أو قلة النوم أو مرض جسدي.",
        },
        {
          title: "لماذا تهم المساعدة المبكرة",
          body: "يرتبط التقييم المبكر والرعاية المنتظمة بتعافٍ أفضل. تغيّرات مثل الانعزال واضطراب النوم وصعوبة التفكير بوضوح وازدياد الشك تستحق مناقشتها مع مختص.",
        },
      ],
      seek: {
        title: "متى تكون الحالة عاجلة",
        body: "إذا كان أحدهم في خطر، أو يتحدث عن الانتحار أو إيذاء نفسه أو غيره، أو يسمع أصواتاً تأمره بالإيذاء، أو لا يستطيع الاعتناء بنفسه، فاتصل بالطوارئ فوراً. ابقَ هادئاً وأنصت ولا تجادله في ما يعيشه.",
      },
      leansTitle: ["ما تضيفه SynQ", "للذهان."],
      leans: [
        {
          name: "مساحة بسيطة",
          body: "بلا حركة منجرفة ولا ضغط: الشاشات تظهر وتتلاشى فقط، ولا شيء يطلب منك السرعة.",
        },
        {
          name: "التثبيت",
          body: "تمرين 5-4-3-2-1 يعيد انتباهك إلى الغرفة التي أنت فيها.",
        },
        {
          name: "مفكرة خاصة",
          body: "هي لك افتراضيًا: لا يرى مختصك إلا ما تختار مشاركته. استثناء واحد: إن أشار شيء تسجّله أو تكتبه إلى أنك قد تكون في خطر، ترى أرقام الطوارئ، ويُنبَّه مختصك إن كنت قد ربطت حسابك به.",
        },
      ],
      faqTitle: ["أسئلة شائعة", "عن الذهان."],
      faq: [
        {
          question: "هل الذهان هو الفصام نفسه؟",
          answer: "لا. قد يحدث الذهان في عدة حالات، والفصام واحدة منها.",
        },
        {
          question: "هل يمكن التعافي من الذهان؟",
          answer: "يتعافى كثيرون أو يتحسنون كثيراً، خاصةً مع الرعاية المبكرة والمستمرة.",
        },
        {
          question: "هل تساعد SynQ في الأزمات؟",
          answer: "لا. SynQ ليست خدمة طوارئ. اتصل بالطوارئ المحلية، وتجد الأرقام في صفحة المساعدة.",
        },
      ],
    },
  },
};

const fr: ConditionsCopy = {
  ui: {
    paths: "Parcours de soins",
    sourcesTitle: "Sources et lectures complémentaires",
    disclaimer: "Informations générales, ni diagnostic ni avis médical. Seul un professionnel de santé habilité peut poser un diagnostic.",
    mira: "Commencer une orientation avec Mira",
    help: "Besoin d'aide maintenant ? Numéros d'urgence",
    others: "Autres parcours de soins",
    start: {
      titleA: "Commencez par",
      titleB: "une conversation.",
      body: "Mira vous guide à travers des situations du quotidien et de courtes questions, puis suggère un parcours de soins à aborder avec votre clinicien. Mira est un logiciel : elle oriente, jamais elle ne pose de diagnostic.",
    },
  },
  pages: {
    adhd: {
      seo: {
        title: "TDAH : signes, diagnostic et soutien au quotidien",
        description: "Ce qu'est le TDAH, ses manifestations chez l'adulte et le jeune, comment il est évalué et en quoi un soutien quotidien entre les rendez-vous peut aider.",
      },
      name: "TDAH",
      subtitle: "Signes, évaluation et soutien au quotidien",
      what: "Une différence dans la régulation de l'attention, de l'activité et des impulsions. Cela n'a rien à voir avec l'effort ou l'intelligence : la difficulté tient souvent à démarrer, à rester sur une tâche et à garder la notion du temps.",
      signsTitle: ["Les signes", "du TDAH."],
      signs: [
        "Il est difficile de commencer une tâche, même importante",
        "Le temps, les étapes et les objets vous échappent",
        "Un corps agité ou un esprit qui saute sans cesse d'une idée à l'autre",
        "Une concentration longue et intense sur ce qui vous passionne vraiment",
      ],
      sections: [
        {
          title: "Le TDAH au quotidien",
          body: "Le TDAH débute dans l'enfance, même s'il n'est parfois reconnu que plus tard, et peut se poursuivre à l'âge adulte. Il peut influer sur l'école, le travail, l'argent et les relations, et il diffère d'une personne à l'autre : certaines sont visiblement agitées, d'autres perdent surtout leur concentration en silence.",
        },
        {
          title: "Comment le TDAH est évalué",
          body: "Un clinicien qualifié examine les difficultés actuelles, depuis combien de temps elles existent, y compris les signes dans l'enfance, si elles apparaissent dans plusieurs contextes, et ce qui pourrait aussi les expliquer, comme des troubles du sommeil, de l'anxiété ou une humeur basse. Un questionnaire seul ne permet pas de diagnostiquer un TDAH.",
        },
      ],
      seek: {
        title: "Quand en parler à un professionnel",
        body: "Parlez-en à un médecin ou à un professionnel de la santé mentale si l'attention, l'agitation ou l'impulsivité gênent régulièrement vos études, votre travail ou vos relations, ou si vous le remarquez chez votre enfant.",
      },
      leansTitle: ["Ce que SynQ ajoute", "pour le TDAH."],
      leans: [
        {
          name: "Spark",
          body: "Écrivez une seule chose ; elle revient sous forme de toutes petites étapes à cocher, à côté d'un court minuteur de concentration.",
        },
        {
          name: "Concentration et énergie",
          body: "Le point quotidien suit les deux, de sorte qu'une semaine dispersée se voit tôt.",
        },
        {
          name: "Exercices courts",
          body: "Sprints de concentration et respiration carrée, quelques minutes chacun.",
        },
      ],
      faqTitle: ["Vos questions", "sur le TDAH."],
      faq: [
        {
          question: "Un adulte peut-il avoir un TDAH ?",
          answer: "Oui. Beaucoup de personnes gardent des symptômes à l'âge adulte, et certaines sont évaluées pour la première fois à l'âge adulte.",
        },
        {
          question: "Un test en ligne peut-il diagnostiquer un TDAH ?",
          answer: "Non. Les outils de dépistage peuvent indiquer qu'une évaluation est utile, mais seul un professionnel de santé habilité peut poser un diagnostic.",
        },
        {
          question: "SynQ traite-t-elle le TDAH ?",
          answer: "Non. SynQ offre un soutien quotidien entre les rendez-vous. Le diagnostic et le traitement restent du ressort de votre clinicien.",
        },
      ],
    },
    "bipolar-disorder": {
      seo: {
        title: "Trouble bipolaire : signes, épisodes et soutien",
        description: "Ce qu'est le trouble bipolaire, les signes des épisodes d'humeur haute et basse, l'importance du sommeil et de la routine, et quand consulter.",
      },
      name: "Trouble bipolaire",
      subtitle: "Épisodes d'humeur, signes précoces et soutien",
      what: "Des périodes d'énergie inhabituellement élevée et des périodes d'humeur basse, avec des phases plus stables entre les deux. Le sommeil et la routine sont souvent les premiers à changer, parfois plusieurs jours avant l'humeur.",
      signsTitle: ["Les signes du", "trouble bipolaire."],
      signs: [
        "Peu de sommeil sans sensation de fatigue",
        "Pensées qui s'emballent, grands projets, dépenses rapides",
        "Des semaines de faible énergie et d'humeur plate",
        "Une humeur qui change plus vite que la journée",
      ],
      sections: [
        {
          title: "Épisodes hauts et bas",
          body: "Un épisode maniaque ou hypomaniaque s'accompagne d'une humeur et d'une énergie inhabituellement élevées ou irritables. Un épisode dépressif s'accompagne d'une humeur basse et d'une perte d'intérêt. Les épisodes varient en durée et en intensité, et beaucoup de personnes connaissent des périodes plus stables entre eux.",
        },
        {
          title: "Pourquoi le sommeil et la routine comptent",
          body: "Des changements dans le sommeil, l'activité et le rythme de la journée peuvent précéder un épisode d'humeur. Les repérer tôt et les partager avec un clinicien peut vous aider à agir plus vite. Ne modifiez ni n'arrêtez jamais un médicament sans en parler à votre prescripteur.",
        },
      ],
      seek: {
        title: "Quand en parler à un professionnel",
        body: "Parlez-en à un médecin ou à un psychiatre si votre humeur s'éloigne beaucoup de votre plage habituelle ou bouleverse votre vie. Si vous pensez à vous faire du mal, ou si vous ou quelqu'un d'autre êtes en danger, appelez immédiatement les services d'urgence.",
      },
      leansTitle: ["Ce que SynQ ajoute", "pour le trouble bipolaire."],
      leans: [
        {
          name: "Sommeil et rythme",
          body: "Les heures de sommeil, l'humeur et l'énergie sont lues par rapport à votre plage habituelle, et non à une moyenne.",
        },
        {
          name: "Changements précoces",
          body: "Lorsque votre sommeil, votre humeur ou votre énergie sort de votre plage habituelle, vous voyez une note bienveillante à aborder avec votre clinicien. Si cela évoque un risque grave, vous voyez les numéros d'urgence, et votre clinicien est alerté si vous en avez relié un.",
        },
        {
          name: "Bibliothèque de lecture",
          body: "De courts articles de l'OMS, du NIMH, du NICE et du NHS, à votre rythme.",
        },
      ],
      faqTitle: ["Vos questions", "sur le trouble bipolaire."],
      faq: [
        {
          question: "Le trouble bipolaire, est-ce la même chose que des sautes d'humeur ?",
          answer: "Non. Ses épisodes sont des changements marqués d'humeur et d'énergie, qui durent et affectent la vie quotidienne, au-delà des hauts et des bas ordinaires.",
        },
        {
          question: "Le trouble bipolaire peut-il être pris en charge ?",
          answer: "Oui. Avec des soins professionnels, qui peuvent inclure des médicaments et un soutien psychologique, beaucoup de personnes le gèrent bien.",
        },
        {
          question: "SynQ prédit-elle les épisodes ?",
          answer: "Non. SynQ montre les changements par rapport à votre plage habituelle pour que vous puissiez en parler avec votre clinicien. Elle ne prédit ni ne diagnostique.",
        },
      ],
    },
    psychosis: {
      seo: {
        title: "Psychose : signes précoces et quand demander de l'aide",
        description: "Ce qu'est la psychose, ses signes précoces (expériences ou croyances inhabituelles), l'importance d'une aide précoce et où s'adresser en urgence.",
      },
      name: "Psychose",
      subtitle: "Signes précoces, soutien et quand demander de l'aide",
      what: "Dans la psychose, une partie de ce que vous voyez, entendez ou croyez n'est plus partagée par votre entourage. La schizophrénie est l'une des affections où elle peut se manifester. Un soutien régulier et précoce fait une vraie différence.",
      signsTitle: ["Les signes", "de la psychose."],
      signs: [
        "Entendre ou voir des choses que les autres ne perçoivent pas",
        "Des convictions fortes, ou le sentiment d'être observé",
        "Des pensées confuses ou difficiles à suivre",
        "Repli sur soi, mauvais sommeil, moins d'énergie pour les tâches quotidiennes",
      ],
      sections: [
        {
          title: "Ce qui peut conduire à la psychose",
          body: "La psychose est un ensemble d'expériences plutôt qu'une maladie unique. Elle peut survenir avec la schizophrénie, le trouble bipolaire ou une dépression sévère, et peut aussi être liée à des substances, au manque de sommeil ou à une maladie physique.",
        },
        {
          title: "Pourquoi une aide précoce compte",
          body: "Une évaluation précoce et des soins réguliers sont associés à un meilleur rétablissement. Des changements comme le repli sur soi, des troubles du sommeil, des difficultés à penser clairement ou une méfiance croissante méritent d'être abordés avec un professionnel.",
        },
      ],
      seek: {
        title: "Quand c'est urgent",
        body: "Si une personne est en danger, parle de suicide ou de se faire du mal ou d'en faire à autrui, entend des voix qui lui ordonnent de nuire, ou ne peut plus prendre soin d'elle-même, appelez immédiatement les services d'urgence. Restez calme, écoutez, et ne cherchez pas à la contredire.",
      },
      leansTitle: ["Ce que SynQ ajoute", "pour la psychose."],
      leans: [
        {
          name: "Un espace calme",
          body: "Pas de mouvement qui défile et aucune pression : les écrans ne font que s'estomper, et rien ne demande d'aller vite.",
        },
        {
          name: "Ancrage",
          body: "L'exercice 5-4-3-2-1 ramène l'attention vers la pièce où vous vous trouvez.",
        },
        {
          name: "Un journal privé",
          body: "À vous par défaut : votre clinicien ne voit que ce que vous choisissez de partager. Une exception : si ce que vous notez ou écrivez laisse penser que vous pourriez être en danger, vous voyez les numéros d'urgence, et votre clinicien est alerté si vous en avez relié un.",
        },
      ],
      faqTitle: ["Vos questions", "sur la psychose."],
      faq: [
        {
          question: "La psychose, est-ce la même chose que la schizophrénie ?",
          answer: "Non. La psychose peut survenir dans plusieurs affections ; la schizophrénie en est une.",
        },
        {
          question: "Peut-on se rétablir d'une psychose ?",
          answer: "Beaucoup de personnes se rétablissent ou s'améliorent nettement, surtout avec des soins précoces et continus.",
        },
        {
          question: "SynQ peut-elle aider en cas de crise ?",
          answer: "Non. SynQ n'est pas un service d'urgence. Contactez les services d'urgence locaux ; les numéros figurent sur la page d'aide.",
        },
      ],
    },
  },
};

export const conditionsCopy: Record<SiteLang, ConditionsCopy> = { en, ar, fr };
