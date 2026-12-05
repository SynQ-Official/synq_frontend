import type { SiteLang } from "./config";

/**
 * Copy of /care-paths — the one page that describes the three care paths (ADHD, bipolar disorder, psychosis).
 * One word everywhere: "care path" (menu, footer, page, metadata). The code keeps the `track` identifiers.
 * It says what each is and how it can show up, and what the daily space does differently for it. It does not repeat
 * how Mira or Lumina work (that lives on /mira and /lumina) and it never offers a diagnosis.
 */
export type TrackId = "adhd" | "bipolar" | "psychosis";

type TrackCopy = {
  /** Tab label. */
  tab: string;
  /** Small kicker over the title. */
  kicker: string;
  title: string;
  /** What it is, in two plain sentences. */
  what: string;
  signsTitle: string;
  signs: readonly string[];
  /** How the daily space leans for this track. */
  leansTitle: string;
  leans: readonly { name: string; body: string }[];
  /** Caption under the picture. */
  visual: { caption: string; labels: readonly string[] };
};

export type TracksCopy = {
  seo: { title: string; description: string };
  hero: { eyebrow: string; titleA: string; titleB: string; body: string; scroll: string };
  explorer: { eyebrow: string; titleA: string; titleB: string; pick: string; tracks: Record<TrackId, TrackCopy> };
  matrix: {
    eyebrow: string;
    titleA: string;
    titleB: string;
    body: string;
    columns: readonly string[];
    rows: readonly { label: string; values: readonly [boolean, boolean, boolean] }[];
    yes: string;
    no: string;
  };
  cta: { eyebrow: string; titleA: string; titleB: string; body: string; primary: string; note: string };
};

const en: TracksCopy = {
  seo: {
    title: "ADHD, bipolar and psychosis: signs and care paths",
    description:
      "What ADHD, bipolar disorder and psychosis are, how each can show up in daily life, and the tools each SynQ care path adds. In English and Arabic.",
  },
  hero: {
    eyebrow: "Care paths",
    titleA: "Care paths for ADHD,",
    titleB: "bipolar disorder and psychosis.",
    body: "Three care paths share one daily core: check-in, journal and monthly summary. Each adds a few tools suited to it. Mira's orientation suggests a path, and your clinician can confirm or change it.",
    scroll: "Explore the care paths",
  },
  explorer: {
    eyebrow: "The three conditions",
    titleA: "Three ways a mind",
    titleB: "can need support.",
    pick: "Choose a care path",
    tracks: {
      adhd: {
        tab: "ADHD",
        kicker: "Attention and organisation",
        title: "ADHD",
        what: "A difference in how attention, activity and impulses are regulated. It has nothing to do with effort or intelligence: the hard part is usually starting, staying with a task and keeping track of time.",
        signsTitle: "How it can show up",
        signs: [
          "Starting a task is hard, even one that matters",
          "Time, steps and objects slip away",
          "A restless body or a mind that keeps jumping",
          "Long, intense focus on what truly interests you",
        ],
        leansTitle: "What the ADHD care path adds",
        leans: [
          { name: "Spark", body: "Write one thing; it comes back as tiny steps to tick off, beside a short focus timer." },
          { name: "Focus and energy", body: "The check-in follows both, so a scattered week is visible early." },
          { name: "Short exercises", body: "Focus sprints and box breathing, a few minutes each." },
        ],
        visual: { caption: "Scattered effort, lined up one step at a time", labels: ["Everything at once", "One step"] },
      },
      bipolar: {
        tab: "Bipolar disorder",
        kicker: "Mood and energy cycles",
        title: "Bipolar disorder",
        what: "Stretches of unusually high energy and stretches of low mood, with steadier periods between them. Sleep and routine are often the first things to move, sometimes days before the mood does.",
        signsTitle: "How it can show up",
        signs: [
          "Little sleep without feeling tired",
          "Racing thoughts, big plans, quick spending",
          "Weeks of low energy and a flat mood",
          "A mood that changes faster than the day does",
        ],
        leansTitle: "What the bipolar disorder care path adds",
        leans: [
          { name: "Sleep and rhythm", body: "Hours slept, mood and energy are read against your usual range, not an average." },
          { name: "Early changes", body: "When your sleep, mood or energy moves outside your usual range, you see a gentle note to discuss with your clinician. If it suggests a serious risk, you see emergency numbers, and your clinician is alerted if you have connected one." },
          { name: "Reading library", body: "Short articles from WHO, NIMH, NICE and the NHS, at your pace." },
          { name: "Spark", body: "Write one thing; it comes back as small steps, beside a short focus timer. It goes lighter when your sleep or energy call for rest." },
        ],
        visual: { caption: "Your usual range, and how far the days move from it", labels: ["Higher", "Usual", "Lower"] },
      },
      psychosis: {
        tab: "Psychosis",
        kicker: "Perception and thinking",
        title: "Psychosis",
        what: "In psychosis, some of what you see, hear or believe is no longer shared by those around you. Schizophrenia is one condition where it can return. Steady, early support makes a real difference.",
        signsTitle: "How it can show up",
        signs: [
          "Hearing or seeing things others do not",
          "Strong beliefs, or a sense of being watched",
          "Thoughts that feel jumbled or hard to follow",
          "Pulling back, sleeping badly, less energy for daily tasks",
        ],
        leansTitle: "What the psychosis care path adds",
        leans: [
          { name: "A quiet space", body: "No drifting motion and no pressure: the screens only fade, and nothing asks for speed." },
          { name: "Grounding", body: "The 5-4-3-2-1 exercise brings attention back to the room you are in." },
          { name: "A private journal", body: "Yours by default: your clinician sees only what you choose to share. One exception: if something you log or write suggests you may be in danger, you see emergency numbers, and your clinician is alerted if you have connected one." },
          { name: "Spark", body: "Write one thing; it comes back as small steps, beside a short focus timer. It goes lighter when your sleep or energy call for rest." },
        ],
        visual: { caption: "Five things you see, four you feel, and so on, back to the room", labels: ["5", "4", "3", "2", "1"] },
      },
    },
  },
  matrix: {
    eyebrow: "At a glance",
    titleA: "What changes,",
    titleB: "and what stays.",
    body: "The check-in, the journal and the reports are the same for everyone. Only what sits around them adapts.",
    columns: ["ADHD", "Bipolar disorder", "Psychosis"],
    rows: [
      { label: "Spark: one task into small steps", values: [true, true, true] },
      { label: "Focus timer", values: [true, true, true] },
      { label: "Sleep and rhythm read against your usual range", values: [false, true, false] },
      { label: "Reading library", values: [false, true, true] },
      { label: "Grounding exercises", values: [false, false, true] },
      { label: "Motion-free, quiet screens", values: [false, false, true] },
    ],
    yes: "Included",
    no: "Not included",
  },
  cta: {
    eyebrow: "Not sure which one?",
    titleA: "Start with",
    titleB: "a conversation.",
    body: "Mira walks you through everyday situations and quick questions, then suggests a care path to discuss with your clinician. Mira is software: it orients, it never diagnoses.",
    primary: "Meet Mira",
    note: "Only a licensed professional can make a diagnosis.",
  },
};

const ar: TracksCopy = {
  seo: {
    title: "مسارات الرعاية لفرط الحركة وثنائي القطب والذهان",
    description:
      "ما هو اضطراب فرط الحركة وتشتت الانتباه والاضطراب ثنائي القطب والذهان، وكيف يظهر كلٌّ منها في الحياة اليومية، وما الأدوات التي يضيفها كل مسار رعاية في SynQ.",
  },
  hero: {
    eyebrow: "مسارات الرعاية",
    titleA: "مسارات رعاية لفرط الحركة،",
    titleB: "وثنائي القطب والذهان.",
    body: "ثلاثة مسارات رعاية تتشارك نواة يومية واحدة: الفحص اليومي والمفكرة والملخص الشهري، ويضيف كل مسار بعض الأدوات المناسبة له. يقترح توجيه ميرا مسارًا، ويمكن لمختصك أن يؤكده أو يغيّره.",
    scroll: "استكشف مسارات الرعاية",
  },
  explorer: {
    eyebrow: "الحالات الثلاث",
    titleA: "ثلاث طرق قد يحتاج",
    titleB: "فيها العقل إلى دعم.",
    pick: "اختر مسار رعاية",
    tracks: {
      adhd: {
        tab: "فرط الحركة وتشتت الانتباه",
        kicker: "الانتباه والتنظيم",
        title: "فرط الحركة وتشتت الانتباه",
        what: "اختلاف في تنظيم الانتباه والنشاط والاندفاع. لا علاقة له بالجهد أو الذكاء: الصعوبة غالبًا في البدء، والبقاء مع المهمة، وتتبّع الوقت.",
        signsTitle: "كيف قد يظهر",
        signs: [
          "صعوبة في بدء مهمة، حتى المهمة المهمة",
          "يضيع الوقت والخطوات والأغراض",
          "جسد لا يهدأ أو عقل يقفز من فكرة إلى أخرى",
          "تركيز طويل وعميق على ما يثير اهتمامك حقًا",
        ],
        leansTitle: "ما يضيفه مسار فرط الحركة",
        leans: [
          { name: "سبارك", body: "اكتب شيئًا واحدًا، فيعود إليك خطواتٍ صغيرة تضع عليها علامة، بجانب مؤقت تركيز قصير." },
          { name: "التركيز والطاقة", body: "يتابعهما الفحص اليومي، فيظهر الأسبوع المشتَّت مبكرًا." },
          { name: "تمارين قصيرة", body: "جولات تركيز وتنفّس مربّع، بضع دقائق لكلٍّ منها." },
        ],
        visual: { caption: "جهد مبعثر، يصطف خطوةً بعد خطوة", labels: ["كل شيء دفعة واحدة", "خطوة واحدة"] },
      },
      bipolar: {
        tab: "الاضطراب ثنائي القطب",
        kicker: "دورات المزاج والطاقة",
        title: "الاضطراب ثنائي القطب",
        what: "فترات من الطاقة المرتفعة على غير المعتاد وفترات من المزاج المنخفض، تتخللها فترات أهدأ. غالبًا ما يتحرك النوم والروتين أولًا، وأحيانًا قبل المزاج بأيام.",
        signsTitle: "كيف قد يظهر",
        signs: [
          "نوم قليل دون شعور بالتعب",
          "أفكار متسارعة وخطط كبيرة وإنفاق سريع",
          "أسابيع من الطاقة المنخفضة والمزاج المسطّح",
          "مزاج يتغيّر أسرع من اليوم نفسه",
        ],
        leansTitle: "ما يضيفه مسار ثنائي القطب",
        leans: [
          { name: "النوم والإيقاع", body: "تُقرأ ساعات النوم والمزاج والطاقة مقارنةً بنطاقك المعتاد، لا بمتوسط عام." },
          { name: "تغيّرات مبكرة", body: "حين يخرج نومك أو مزاجك أو طاقتك عن نطاقك المعتاد، تظهر لك ملاحظة لطيفة تناقشها مع مختصك. وإن أشار ذلك إلى خطر جدي، ترى أرقام الطوارئ، ويُنبَّه مختصك إن كنت قد ربطت حسابك به." },
          { name: "مكتبة القراءة", body: "مقالات قصيرة من منظمة الصحة العالمية وNIMH وNICE وNHS، بوتيرتك." },
          { name: "سبارك", body: "اكتب شيئًا واحدًا، فيعود إليك خطواتٍ صغيرة، بجانب مؤقت تركيز قصير. ويخفّف الإيقاع حين يحتاج نومك أو طاقتك إلى الراحة." },
        ],
        visual: { caption: "نطاقك المعتاد، ومدى ابتعاد الأيام عنه", labels: ["أعلى", "المعتاد", "أدنى"] },
      },
      psychosis: {
        tab: "الذهان",
        kicker: "الإدراك والتفكير",
        title: "الذهان",
        what: "في الذهان يصبح بعض ما تراه أو تسمعه أو تعتقده غير مشترك مع من حولك. الفصام إحدى الحالات التي قد يعود فيها. والدعم المبكر المنتظم يصنع فرقًا حقيقيًا.",
        signsTitle: "كيف قد يظهر",
        signs: [
          "سماع أو رؤية ما لا يراه الآخرون",
          "قناعات قوية، أو شعور بأنك مراقَب",
          "أفكار مشوّشة يصعب تتبّعها",
          "انسحاب ونوم سيّئ وطاقة أقل للمهام اليومية",
        ],
        leansTitle: "ما يضيفه مسار الذهان",
        leans: [
          { name: "مساحة بسيطة", body: "بلا حركة منجرفة ولا ضغط: الشاشات تظهر وتتلاشى فقط، ولا شيء يطلب منك السرعة." },
          { name: "التثبيت", body: "تمرين 5-4-3-2-1 يعيد انتباهك إلى الغرفة التي أنت فيها." },
          { name: "مفكرة خاصة", body: "هي لك افتراضيًا: لا يرى مختصك إلا ما تختار مشاركته. استثناء واحد: إن أشار شيء تسجّله أو تكتبه إلى أنك قد تكون في خطر، ترى أرقام الطوارئ، ويُنبَّه مختصك إن كنت قد ربطت حسابك به." },
          { name: "سبارك", body: "اكتب شيئًا واحدًا، فيعود إليك خطواتٍ صغيرة، بجانب مؤقت تركيز قصير. ويخفّف الإيقاع حين يحتاج نومك أو طاقتك إلى الراحة." },
        ],
        visual: { caption: "خمسة أشياء ترى، وأربعة تلمس، وهكذا، عودةً إلى الغرفة", labels: ["5", "4", "3", "2", "1"] },
      },
    },
  },
  matrix: {
    eyebrow: "في لمحة",
    titleA: "ما يتغيّر،",
    titleB: "وما يبقى.",
    body: "الفحص اليومي والمفكرة والتقارير واحدة للجميع. وحده ما يحيط بها يتكيّف.",
    columns: ["فرط الحركة", "الاضطراب ثنائي القطب", "الذهان"],
    rows: [
      { label: "سبارك: مهمة واحدة إلى خطوات صغيرة", values: [true, true, true] },
      { label: "مؤقت التركيز", values: [true, true, true] },
      { label: "النوم والإيقاع مقارنةً بنطاقك المعتاد", values: [false, true, false] },
      { label: "مكتبة القراءة", values: [false, true, true] },
      { label: "تمارين التثبيت", values: [false, false, true] },
      { label: "شاشات بسيطة بلا حركة", values: [false, false, true] },
    ],
    yes: "مشمول",
    no: "غير مشمول",
  },
  cta: {
    eyebrow: "لست متأكدًا من مسار رعايتك؟",
    titleA: "ابدأ",
    titleB: "بمحادثة.",
    body: "تمرّ معك ميرا على مواقف يومية وأسئلة سريعة، ثم تقترح مسار رعاية تناقشه مع مختصك. ميرا برنامج: توجّه ولا تشخّص أبدًا.",
    primary: "تعرّف على ميرا",
    note: "التشخيص لا يقوم به إلا مختص مرخَّص.",
  },
};

const fr: TracksCopy = {
  seo: {
    title: "TDAH, trouble bipolaire et psychose : signes et parcours de soins",
    description:
      "Ce que sont le TDAH, le trouble bipolaire et la psychose, leurs manifestations au quotidien et les outils de chaque parcours SynQ. En anglais et en arabe.",
  },
  hero: {
    eyebrow: "Parcours de soins",
    titleA: "Des parcours de soins pour le TDAH,",
    titleB: "le trouble bipolaire et la psychose.",
    body: "Trois parcours de soins partagent un même socle quotidien : point quotidien, journal et bilan mensuel. Chacun ajoute quelques outils adaptés. L'orientation de Mira suggère un parcours, et votre clinicien peut le confirmer ou le modifier.",
    scroll: "Découvrir les parcours de soins",
  },
  explorer: {
    eyebrow: "Les trois conditions",
    titleA: "Trois façons dont l'esprit",
    titleB: "peut avoir besoin de soutien.",
    pick: "Choisir un parcours de soins",
    tracks: {
      adhd: {
        tab: "TDAH",
        kicker: "Attention et organisation",
        title: "TDAH",
        what: "Une différence dans la régulation de l'attention, de l'activité et des impulsions. Cela n'a rien à voir avec l'effort ou l'intelligence : la difficulté tient souvent à démarrer, à rester sur une tâche et à garder la notion du temps.",
        signsTitle: "Comment il peut se manifester",
        signs: [
          "Il est difficile de commencer une tâche, même importante",
          "Le temps, les étapes et les objets nous échappent",
          "Un corps agité ou un esprit qui saute sans cesse d'une idée à l'autre",
          "Une concentration longue et intense sur ce qui vous passionne vraiment",
        ],
        leansTitle: "Ce qu'ajoute le parcours TDAH",
        leans: [
          { name: "Spark", body: "Écrivez une seule chose ; elle revient sous forme de toutes petites étapes à cocher, à côté d'un court minuteur de concentration." },
          { name: "Concentration et énergie", body: "Le point quotidien suit les deux, de sorte qu'une semaine dispersée se voit tôt." },
          { name: "Exercices courts", body: "Sprints de concentration et respiration carrée, quelques minutes chacun." },
        ],
        visual: { caption: "Des efforts éparpillés, alignés une étape à la fois", labels: ["Tout à la fois", "Une étape"] },
      },
      bipolar: {
        tab: "Trouble bipolaire",
        kicker: "Cycles d'humeur et d'énergie",
        title: "Trouble bipolaire",
        what: "Des périodes d'énergie inhabituellement élevée et des périodes d'humeur basse, avec des phases plus stables entre les deux. Le sommeil et la routine sont souvent les premiers à changer, parfois plusieurs jours avant l'humeur.",
        signsTitle: "Comment il peut se manifester",
        signs: [
          "Peu de sommeil sans sensation de fatigue",
          "Pensées qui s'emballent, grands projets, dépenses rapides",
          "Des semaines de faible énergie et d'humeur plate",
          "Une humeur qui change plus vite que la journée",
        ],
        leansTitle: "Ce qu'ajoute le parcours trouble bipolaire",
        leans: [
          { name: "Sommeil et rythme", body: "Les heures de sommeil, l'humeur et l'énergie sont lues par rapport à votre plage habituelle, et non à une moyenne." },
          { name: "Changements précoces", body: "Lorsque votre sommeil, votre humeur ou votre énergie sort de votre plage habituelle, vous voyez une note bienveillante à aborder avec votre clinicien. Si cela évoque un risque grave, vous voyez les numéros d'urgence, et votre clinicien est alerté si vous en avez relié un." },
          { name: "Bibliothèque de lecture", body: "De courts articles de l'OMS, du NIMH, du NICE et du NHS, à votre rythme." },
          { name: "Spark", body: "Écrivez une seule chose ; elle revient sous forme de petites étapes, à côté d'un court minuteur de concentration. Il se fait plus léger quand votre sommeil ou votre énergie demandent du repos." },
        ],
        visual: { caption: "Votre plage habituelle, et l'écart des jours par rapport à elle", labels: ["Plus haut", "Habituel", "Plus bas"] },
      },
      psychosis: {
        tab: "Psychose",
        kicker: "Perception et pensée",
        title: "Psychose",
        what: "Dans la psychose, une partie de ce que vous voyez, entendez ou croyez n'est plus partagée par votre entourage. La schizophrénie est l'une des conditions où elle peut revenir. Un soutien régulier et précoce fait une vraie différence.",
        signsTitle: "Comment elle peut se manifester",
        signs: [
          "Entendre ou voir des choses que les autres ne perçoivent pas",
          "Des convictions fortes, ou le sentiment d'être observé",
          "Des pensées confuses ou difficiles à suivre",
          "Repli sur soi, mauvais sommeil, moins d'énergie pour les tâches quotidiennes",
        ],
        leansTitle: "Ce qu'ajoute le parcours psychose",
        leans: [
          { name: "Un espace calme", body: "Pas de mouvement qui défile et aucune pression : les écrans ne font que s'estomper, et rien ne demande d'aller vite." },
          { name: "Ancrage", body: "L'exercice 5-4-3-2-1 ramène l'attention vers la pièce où vous vous trouvez." },
          { name: "Un journal privé", body: "À vous par défaut : votre clinicien ne voit que ce que vous choisissez de partager. Une exception : si ce que vous notez ou écrivez laisse penser que vous pourriez être en danger, vous voyez les numéros d'urgence, et votre clinicien est alerté si vous en avez relié un." },
          { name: "Spark", body: "Écrivez une seule chose ; elle revient sous forme de petites étapes, à côté d'un court minuteur de concentration. Il se fait plus léger quand votre sommeil ou votre énergie demandent du repos." },
        ],
        visual: { caption: "Cinq choses que vous voyez, quatre que vous ressentez, et ainsi de suite, jusqu'au retour dans la pièce", labels: ["5", "4", "3", "2", "1"] },
      },
    },
  },
  matrix: {
    eyebrow: "En un coup d'œil",
    titleA: "Ce qui change,",
    titleB: "et ce qui reste.",
    body: "Le point quotidien, le journal et les rapports sont les mêmes pour tous. Seul ce qui les entoure s'adapte.",
    columns: ["TDAH", "Trouble bipolaire", "Psychose"],
    rows: [
      { label: "Spark : une tâche en petites étapes", values: [true, true, true] },
      { label: "Minuteur de concentration", values: [true, true, true] },
      { label: "Sommeil et rythme lus par rapport à votre plage habituelle", values: [false, true, false] },
      { label: "Bibliothèque de lecture", values: [false, true, true] },
      { label: "Exercices d'ancrage", values: [false, false, true] },
      { label: "Écrans calmes, sans mouvement", values: [false, false, true] },
    ],
    yes: "Inclus",
    no: "Non inclus",
  },
  cta: {
    eyebrow: "Vous ne savez pas lequel ?",
    titleA: "Commencez par",
    titleB: "une conversation.",
    body: "Mira vous guide à travers des situations du quotidien et de courtes questions, puis suggère un parcours de soins à aborder avec votre clinicien. Mira est un logiciel : elle oriente, jamais elle ne pose de diagnostic.",
    primary: "Découvrir Mira",
    note: "Seul un professionnel de santé habilité peut poser un diagnostic.",
  },
};

export const tracksCopy: Record<SiteLang, TracksCopy> = { en, ar, fr };
