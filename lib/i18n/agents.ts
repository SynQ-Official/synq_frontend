import { DEMO_CLINICIAN, DEMO_OBSERVATIONS, DEMO_PATIENT } from "@/content/demo-fixtures";
import type { SiteLang } from "@/lib/i18n/config";

/**
 * Copy for the dedicated agent pages (/mira, /lumina, /psy) and the home page's agents section. Short on purpose:
 * titles, one line each, and the few numbers that matter. `ar` is typed against the same shape as `en`: a missing
 * key fails the build. Names, roles and status lines live in `dictionary.header.agents.items`.
 */

type Pair = readonly [title: string, line: string];
type Item = readonly [title: string, line: string, tag: string];

export type AgentPageCopy = {
  seo: { title: string; description: string };
  hero: { eyebrow: string; titleA: string; titleB: string; body: string; primary: string; secondary: string };
  /** Three numbers under the hero: [value, label]. */
  stats: readonly Pair[];
  role: { eyebrow: string; titleA: string; titleB: string; items: readonly Item[] };
  flow: { eyebrow: string; titleA: string; titleB: string; stepLabel: string; steps: readonly Pair[] };
  trust: {
    eyebrow: string;
    titleA: string;
    titleB: string;
    doesTitle: string;
    does: readonly string[];
    doesNotTitle: string;
    doesNot: readonly string[];
    note: string;
  };
  handoff: { eyebrow: string; title: string; body: string; cta: string };
  cta: { eyebrow: string; titleA: string; titleB: string; body: string; primary: string; benefits: readonly string[] };
};

export type MiraPreviewCopy = {
  caption: string;
  /** The screening tools floating around the hero phone. */
  tools: readonly string[];
  chat: { title: string; chapter: string; question: string; answer: string; typing: string };
  chapters: readonly string[];
  safetyChip: string;
  screens: {
    hello: { greeting: string; ask: string; name: string; cta: string };
    days: { chapter: string; question: string; options: readonly string[] };
    safety: { title: string; status: string; ok: string };
    result: { title: string; signalsTitle: string; areas: readonly string[]; levels: readonly string[]; note: string; review: string; reviewValue: string; download: string };
  };
};

export type LuminaPreviewCopy = {
  caption: string;
  signals: readonly string[];
  today: string;
  saved: string;
  greeting: string;
  views: {
    checkin: { title: string };
    journal: { title: string; entry: string; themes: readonly string[]; note: string };
    trend: { title: string; baseline: string; today: string; verdict: string; consistency: string };
    report: { title: string; sections: readonly string[]; share: string; consent: string };
  };
  bento: { goals: string; week: string };
  /**
   * The first screen of the app, as the window on /lumina and the hero draw it. `levels` [lower, usual, higher] read each
   * ring against the person's usual range, centred on usual (as on /care-paths), never a "higher is better" score.
   */
  home: { wellbeing: string; wellbeingLine: string; levels: readonly [string, string, string]; signalsTitle: string; signals: readonly string[]; planTitle: string; plan: readonly string[]; nextTitle: string; nextLine: string };
};

export type LuminaTracksCopy = {
  eyebrow: string;
  titleA: string;
  titleB: string;
  intro: string;
  /** What every user does, whatever the condition. */
  sharedTitle: string;
  sharedLine: string;
  /** The interactive mood card of the shared routine: five levels, one supportive line each. */
  mood: { title: string; prompt: string; levels: readonly string[]; messages: readonly string[]; saved: string };
  cards: readonly { tag: string; title: string; line: string; points: readonly string[] }[];
  /** Illustrative content for the small live previews inside the two cards (shown under the page's "example content" caption). */
  demo: {
    spark: { heading: string; tasks: readonly string[]; steps: readonly string[]; reminder: string; tip: string };
    library: { heading: string; items: readonly Pair[]; breathe: string };
  };
};

/**
 * The clinician app, drawn on /psy as the real dashboard: its rail, its overview, a request, a patient and a weekly report.
 * Names are examples; codes and times stay as they are in both languages.
 */
export type PsyPreviewCopy = {
  caption: string;
  /** The "shared by the patient" tag: the one rule behind every screen. */
  shared: string;
  greeting: string;
  summary: string;
  /** [name, role] of the signed-in clinician. */
  clinician: Pair;
  search: string;
  /** Rail groups: [group title, item labels]. Same order as the real app, icons are fixed in the component. */
  nav: readonly (readonly [group: string, items: readonly string[]])[];
  settings: string;
  /** The red card of the rail: [title, call to action]. */
  triage: Pair;
  /** The two buttons of the page header: [triage, schedule]. */
  actions: Pair;
  period: string;
  /** [label, value, caption]. */
  kpis: readonly (readonly [label: string, value: string, caption: string])[];
  activity: { title: string; description: string; tabs: readonly string[]; legend: readonly string[] };
  risk: { title: string; description: string; labels: readonly string[]; worsened: string };
  /** [title, meta, badge]. */
  attention: { title: string; description: string; items: readonly (readonly [title: string, meta: string, badge: string])[] };
  /** [time, patient, kind and length]. */
  agenda: { title: string; description: string; today: string; items: readonly (readonly [time: string, patient: string, line: string])[] };
  /** [name, code, last activity]. */
  patients: { title: string; description: string; all: string; columns: readonly string[]; rows: readonly (readonly [name: string, code: string, last: string, observation: string])[] };
  requests: {
    title: string;
    description: string;
    waiting: string;
    note: string;
    /** [name, code, line, wait]. */
    items: readonly (readonly [name: string, code: string, line: string, wait: string])[];
    primary: string;
    accept: string;
    decline: string;
    accepted: string;
  };
  patient: {
    back: string;
    name: string;
    code: string;
    chips: readonly string[];
    statusTitle: string;
    /** [label, value]. */
    facts: readonly Pair[];
    tabs: readonly string[];
    chartTitle: string;
    baseline: string;
    verdict: string;
    signals: readonly string[];
    alertsTitle: string;
    alert: string;
    notShared: string;
  };
  report: {
    title: string;
    description: string;
    patient: string;
    headline: string;
    period: string;
    sections: readonly string[];
    annotate: string;
    annotation: string;
    acknowledge: string;
    acknowledged: string;
  };
};

export type AgentPagesCopy = {
  mira: AgentPageCopy & { preview: MiraPreviewCopy };
  lumina: AgentPageCopy & { preview: LuminaPreviewCopy; tracks: LuminaTracksCopy };
  /** `requestAccess` replaces the workspace sign-in label while the clinician app has no public URL (PSY_APP_URL). */
  psy: AgentPageCopy & { preview: PsyPreviewCopy; requestAccess: string };
};

const en: AgentPagesCopy = {
  mira: {
    seo: {
      title: "Mira: 2-minute ADHD, bipolar & psychosis orientation",
      description:
        "A 2-minute guided questionnaire for ADHD, bipolar disorder and psychosis, built on the ASRS, MDQ and PQ-B screening tools. Orientation, not a diagnosis.",
    },
    hero: {
      eyebrow: "Mira · AI orientation assistant",
      titleA: "Mira: a 2-minute first conversation",
      titleB: "before you see your clinician.",
      body: "SynQ's AI assistant for your first step: a two-minute guided questionnaire, written as a chat, built on screening tools clinicians use (ASRS, MDQ, PQ-B). You leave with a summary to discuss with a clinician. Mira is software, not a person, and does not diagnose.",
      primary: "Start with Mira",
      secondary: "See how it works",
    },
    stats: [
      ["~2", "minutes"],
      ["3", "conditions covered"],
      ["1", "time, at the start"],
    ],
    role: {
      eyebrow: "What Mira does",
      titleA: "What happens",
      titleB: "in the conversation.",
      items: [
        ["Everyday questions", "Everyday situations and quick questions, at your own pace.", "Questions"],
        ["Established screening tools", "Questions adapted from ASRS v1.1 (adult ADHD), MDQ (bipolar disorder) and PQ-B (psychosis), asked as a conversation.", "Tools"],
        ["A suggested next step", "Your answers are summarised by area, with a suggested next step to discuss with your clinician.", "Next step"],
        ["Safety check", "If an answer suggests you may be in danger, Mira shows emergency numbers at once, and alerts your clinician if you have connected one.", "Safety"],
        ["A summary for your clinician", "The main points of your answers, to read with your clinician. Shared only if you choose.", "Summary"],
        ["Private, bilingual", "English or Arabic. Saved to your account, private by default.", "Private"],
      ],
    },
    flow: {
      eyebrow: "How Mira works",
      titleA: "From hello to",
      titleB: "a clear next step.",
      stepLabel: "Step",
      steps: [
        ["Say hello", "Just a first name."],
        ["Talk through your days", "Four short chapters, your own words."],
        ["Safety stays on", "If an answer suggests danger, you see emergency numbers at once."],
        ["Get your summary", "Your answers by area, and a suggested next step."],
      ],
    },
    trust: {
      eyebrow: "Clear boundaries",
      titleA: "Orientation,",
      titleB: "not a diagnosis.",
      doesTitle: "Mira does",
      does: ["Questions based on established tools", "A plain-language summary", "A next-step suggestion", "Emergency numbers the moment you may be at risk"],
      doesNotTitle: "Mira never",
      doesNot: ["Diagnose", "Recommend treatment or medication", "Replace a clinician", "Share without your consent"],
      note: "In an emergency, contact local emergency services or a qualified clinician immediately.",
    },
    handoff: { eyebrow: "After Mira", title: "Meet Lumina.", body: "Your daily space: check-in, journal, your usual range.", cta: "Discover Lumina" },
    cta: {
      eyebrow: "Begin when you are ready",
      titleA: "Two minutes,",
      titleB: "then a conversation with your clinician.",
      body: "Create your account, give your consent, and the orientation opens right away. Connect a clinician later, when you choose.",
      primary: "Start with Mira",
      benefits: ["Open to adults, no referral needed", "Private by default", "A summary for your clinician"],
    },
    preview: {
      caption: "Illustration — example content",
      tools: ["ASRS · ADHD", "MDQ · Bipolar", "PQ-B · Psychosis"],
      chat: {
        title: "Orientation",
        chapter: "Evening",
        question: "How often do you get outside for a walk during the week?",
        answer: "A few times — maybe twice a week.",
        typing: "Next question…",
      },
      chapters: ["Morning", "Midday", "Evening", "Inner voice"],
      safetyChip: "Safety · no urgent flags",
      screens: {
        hello: { greeting: "Hello, I'm Mira.", ask: "What should I call you?", name: DEMO_PATIENT.firstName.en, cta: "Continue" },
        days: { chapter: "Evening", question: "How often do you get outside for a walk during the week?", options: ["Never", "Sometimes", "Often"] },
        safety: { title: "Safety check", status: "Listening", ok: "No urgent flags" },
        result: {
          title: "Your orientation",
          signalsTitle: "Signals observed",
          areas: ["Mood and energy", "Focus and attention", "Perceptions and beliefs"],
          levels: ["More prominent signal", "Moderate signal", "Limited signal"],
          note: "Not a diagnosis. A clinician reads it with you.",
          review: "Clinician review",
          reviewValue: "Recommended",
          download: "Download report",
        },
      },
    },
  },
  lumina: {
    seo: {
      title: "Lumina: daily mood tracker and private journal",
      description:
        "Track mood, energy, focus, stress and sleep in 30 seconds a day, keep a private journal, and share a monthly summary only if you choose.",
    },
    hero: {
      eyebrow: "Lumina · Daily check-in and journal",
      titleA: "Lumina: a 30-second daily check-in",
      titleB: "and a private journal.",
      body: "The part of SynQ you use every day: a 30-second check-in on mood, energy, focus, stress and sleep, and a private journal. As days add up, Lumina shows your usual range so changes stand out, and prepares a monthly summary you choose whether to share.",
      primary: "Sign in to Lumina",
      secondary: "See how it works",
    },
    stats: [
      ["5", "questions a day"],
      ["30", "days in each summary"],
      ["1", "summary a month"],
    ],
    role: {
      eyebrow: "What Lumina holds",
      titleA: "Six parts,",
      titleB: "one daily routine.",
      items: [
        ["A simple welcome", "Opens on how you are today, not on a wall of numbers.", "Today"],
        ["Daily check-in", "Mood, energy, focus, stress and sleep. Seconds, not forms.", "Check-in"],
        ["Smart journal", "Write in English, Gulf Arabic or both. Lumina's AI reads your entries to pick out themes and emotions; it never labels you. Your clinician sees those themes only if you switch sharing on. Private entries are analysed only for your own follow-up and emergency detection.", "Journal"],
        ["Your usual range", "You, compared with you. It takes shape as your check-ins add up; until then, Lumina simply shows your days.", "Usual range"],
        ["Flexible goals", "Done, partly done or missed: every day counts and none of them judges you.", "Goals"],
        ["A monthly summary you control", "The month's trends, journal themes and goals, with what the data can and cannot show. Your clinician sees it only if you switch sharing on.", "Summary"],
      ],
    },
    flow: {
      eyebrow: "A day with Lumina",
      titleA: "A few seconds a day,",
      titleB: "a clearer month.",
      stepLabel: "Step",
      steps: [
        ["Check in", "Five quick questions, a few taps. That is the whole routine."],
        ["Write freely", "English, Gulf Arabic or both, in your own words."],
        ["See it take shape", "Your usual range, your trends and the patterns worth noticing."],
        ["Share by choice", "A monthly summary for your clinician, only when you switch it on."],
      ],
    },
    trust: {
      eyebrow: "Your data, your call",
      titleA: "What Lumina does,",
      titleB: "and never does.",
      doesTitle: "Lumina does",
      does: ["Compares you with you", "Shows what each summary is based on", "Describes patterns, not causes", "Shares only with your consent"],
      doesNotTitle: "Lumina never",
      doesNot: ["Diagnose or label", "Score you against others", "Replace your clinician", "Share your journal without your consent"],
      note: "Lumina is not an emergency service. If something you write suggests you may be in danger, Lumina shows emergency numbers, and alerts your clinician if you have connected one. If you are in danger now, contact local emergency services right away.",
    },
    handoff: { eyebrow: "Before Lumina", title: "Start with Mira.", body: "A private orientation in about two minutes, done once with your account.", cta: "Meet Mira" },
    cta: {
      eyebrow: "Make the days count",
      titleA: "Lumina opens",
      titleB: "after your first conversation.",
      body: "Lumina is part of your SynQ account. Once Mira's orientation is done, your daily space opens.",
      primary: "Sign in to Lumina",
      benefits: ["Daily check-in and journal", "Private by design", "You decide what is shared"],
    },
    tracks: {
      eyebrow: "Three conditions, one daily thread",
      titleA: "Built around",
      titleB: "how you live.",
      intro: "Lumina adapts to the three conditions SynQ supports. Whatever the condition, the daily rhythm is the same — and a clinician stays in charge of care.",
      sharedTitle: "The same daily core, for everyone",
      sharedLine: "ADHD, bipolar disorder and psychosis share one simple routine.",
      mood: {
        title: "How are you today?",
        prompt: "Tap the face that fits. There is no wrong answer.",
        levels: ["Much lower", "Lower", "Usual", "Higher", "Much higher"],
        messages: [
          "Much lower than usual. Noted, and you are not alone with it.",
          "A bit lower than usual. A small step is enough today.",
          "Your usual. That counts too.",
          "A bit higher than usual. Notice how you sleep tonight.",
          "Much higher than usual. Sleep comes first tonight.",
        ],
        saved: "Saved to today",
      },
      cards: [
        {
          tag: "ADHD · Bipolar disorder · Psychosis",
          title: "Spark, your daily organiser",
          line: "Spark is the AI assistant inside Lumina: it helps you structure your day and manage your tasks, and slows down when your sleep or energy call for rest.",
          points: ["Plan and prioritise your day", "Turn big tasks into small, doable steps", "Gentle reminders, never pressure", "Lighter days when your energy is low"],
        },
        {
          tag: "Bipolar disorder · Psychosis",
          title: "Psychoeducation and self-management",
          line: "A library of short readings drawn from WHO, NIMH, NICE and NHS sources, to understand your condition, practise coping strategies and recognise your own triggers.",
          points: ["Psychoeducation in plain language", "Coping strategies you can practise", "Trigger and early-warning awareness", "Reading chosen from your own check-ins"],
        },
      ],
      demo: {
        spark: {
          heading: "Today with Spark",
          tasks: ["Reply to the clinic", "Prepare tomorrow's meeting", "Take a 10-minute walk"],
          steps: ["Open your notes", "Pick three points", "Send them to yourself"],
          reminder: "Reminder · 4:00 pm · Prepare tomorrow's meeting",
          tip: "Tip: start with the smallest step. Five minutes is enough.",
        },
        library: {
          heading: "Library",
          items: [
            ["Understanding your triggers", "5 min read"],
            ["A grounding exercise", "Coping strategy"],
            ["Sleep and mood", "Psychoeducation"],
          ],
          breathe: "Breathe",
        },
      },
    },
    preview: {
      caption: "Illustration — example content",
      signals: ["Mood", "Energy", "Focus", "Stress", "Sleep"],
      today: "Today",
      saved: "Saved",
      greeting: "Good evening",
      views: {
        checkin: { title: "Today's check-in" },
        journal: {
          title: "Smart Journal",
          entry: "Slept badly again, but the morning walk helped. Work still feels heavy.",
          themes: ["Sleep", "Work", "Walking"],
          note: "Themes and emotions — never a diagnosis",
        },
        trend: { title: "Last 30 days", baseline: "Your usual range", today: "Today", verdict: "Within your usual range", consistency: "Consistency" },
        report: { title: "Monthly report", sections: ["Trends", "Evidence", "Data limits"], share: "Share with my clinician", consent: "Only with your consent" },
      },
      bento: { goals: "goals today", week: "This week" },
      home: {
        wellbeing: "Today's wellbeing",
        wellbeingLine: "How you are, at a glance",
        levels: ["Lower", "Usual", "Higher"],
        signalsTitle: "Recent signals",
        signals: ["Your sleep has improved this week", "Mood steady over seven days", "Focus is higher in the morning"],
        planTitle: "Today's plan",
        plan: ["Breathing exercise", "Morning light", "Journal your thoughts"],
        nextTitle: "Within your usual range",
        nextLine: "Nothing to act on today.",
      },
    },
  },
  psy: {
    seo: {
      title: "Software for ADHD, bipolar and psychosis clinicians",
      description:
        "Clinical Hub for licensed clinicians in the UAE and Tunisia: see only what each patient chose to share, plus safety alerts with their evidence. No diagnosis.",
    },
    hero: {
      eyebrow: "Clinical Hub · Consent-based care",
      titleA: "See what changed since the last visit,",
      titleB: "only what your patient chose to share.",
      body: "A web hub for licensed clinicians in the UAE and Tunisia. Patients choose you; you see only what each one shares, plus safety alerts with their evidence. The SynQ team reviews every application, and the decision always stays yours.",
      primary: "Sign in to Clinical Hub",
      secondary: "See how it works",
    },
    stats: [
      ["3", "care paths"],
      ["30", "days in each summary"],
      ["1", "summary per patient a month"],
    ],
    role: {
      eyebrow: "What Clinical Hub holds",
      titleA: "What you see,",
      titleB: "for each patient.",
      items: [
        ["Patient requests", "Patients choose their clinician; you choose your caseload. Nothing is shared until you accept.", "Requests"],
        ["Clinical alerts", "A signal outside someone's usual range reaches you, with the evidence behind it.", "Alerts"],
        ["Patient profiles", "Usual range, trends and what Mira's orientation found, in one record.", "Patients"],
        ["Sessions and coverage", "Schedule, prepare and follow up, and see who covers when you are away.", "Sessions"],
        ["Monthly reports", "Read what the patient shared, then review and annotate it.", "Reports"],
        ["Structured notes", "Your clinical notes, kept beside the journal themes a patient chose to share.", "Notes"],
      ],
    },
    flow: {
      eyebrow: "A day in Clinical Hub",
      titleA: "From a new request to",
      titleB: "a note in the record.",
      stepLabel: "Step",
      steps: [
        ["Accept a request", "A patient asks to share with you. You decide who joins your caseload."],
        ["See what changed", "Alerts and today's sessions first, so nothing waits unseen."],
        ["Read the picture", "Usual range, trends and signals for one patient, against their own range."],
        ["Review and annotate", "A monthly report, read and annotated. The decision stays yours."],
      ],
    },
    trust: {
      eyebrow: "Clear boundaries",
      titleA: "Support for judgment,",
      titleB: "never a substitute.",
      doesTitle: "Clinical Hub does",
      does: ["Shows only what patients share", "Raises signals with their evidence", "Compares each patient with their own usual range", "Keeps your notes and annotations"],
      doesNotTitle: "Clinical Hub never",
      doesNot: ["Diagnose", "Prescribe or advise treatment", "Replace a clinician's judgment", "Share data without consent"],
      note: "Clinical Hub is a clinical support interface, not an emergency service. In immediate danger, contact local emergency services.",
    },
    handoff: { eyebrow: "What your patients use", title: "Meet Lumina.", body: "The daily check-in and journal your patients keep, and share with you only by choice.", cta: "Meet Lumina" },
    cta: {
      eyebrow: "For licensed clinicians",
      titleA: "Apply",
      titleB: "as a clinician.",
      body: "For licensed clinicians in the UAE and Tunisia. Send your application: the SynQ team reviews it and replies by e-mail.",
      primary: "Sign in to Clinical Hub",
      benefits: ["Consent-based sharing", "Alerts with evidence", "Monthly reports"],
    },
    preview: {
      caption: "Illustrative screens of the clinician app, with example content. No real patients.",
      shared: "Shared by the patient",
      greeting: "Today",
      summary: "1 high-priority alert and 3 sessions",
      clinician: [DEMO_CLINICIAN.fullName.en, DEMO_CLINICIAN.role.en],
      search: "Search patients, sessions…",
      nav: [
        ["Workspace", ["Overview", "Requests", "Alerts", "Patients", "Sessions"]],
        ["Clinical records", ["Assessments", "Monthly reports", "Notes"]],
        ["Practice", ["Coverage", "Notifications"]],
      ],
      settings: "Settings",
      triage: ["3 alerts awaiting triage", "Open triage queue"],
      actions: ["Triage", "Schedule"],
      period: "30D",
      kpis: [
        ["Open alerts", "3", "2 new vs prev 30d"],
        ["Active patients", "12", "9 engaged vs prev 30d"],
        ["Sessions completed", "38", "vs prev 30d"],
        ["Pending reviews", "4", "2 assessments · 2 monthly reports"],
      ],
      activity: { title: "Clinical activity", description: "Last 30 days", tabs: ["Sessions", "Alerts", "Patient activity"], legend: ["Completed", "Scheduled", "Cancelled"] },
      risk: { title: "Caseload by status", description: "12 patients in your care", labels: ["Priority", "Follow up", "Stable"], worsened: "1 patient worsened since last week" },
      attention: {
        title: "Needs your attention",
        description: "Alerts, priority reports and pending reviews",
        items: [
          [DEMO_OBSERVATIONS.sleep.en, `${DEMO_PATIENT.shortName.en} · 2 hours ago`, "High"],
          [DEMO_OBSERVATIONS.checkinsPaused.en, "Omar R. · 5 hours ago", "Moderate"],
          ["Priority monthly report", "Lina B. · 1 day ago", "Priority"],
          ["Assessment awaiting review", "Mira orientation · 1 day ago", "Review"],
        ],
      },
      agenda: {
        title: "Agenda",
        description: "Upcoming sessions",
        today: "Today",
        items: [
          ["09:30", DEMO_PATIENT.shortName.en, "follow-up · 45 min"],
          ["11:00", "Adam T.", "intake · 60 min"],
          ["14:15", "Omar R.", "follow-up · 30 min"],
        ],
      },
      patients: {
        title: "Priority patients",
        description: "Ranked by status and open alerts",
        all: "All",
        columns: ["Patient", "Status", "Shared observation", "Open alerts", "Last activity"],
        rows: [
          [DEMO_PATIENT.shortName.en, DEMO_PATIENT.code, "2 hours ago", DEMO_OBSERVATIONS.sleep.en],
          ["Omar R.", "OR-007", "5 hours ago", DEMO_OBSERVATIONS.checkinsPaused.en],
          ["Lina B.", "LB-021", "1 day ago", DEMO_OBSERVATIONS.moodLower.en],
          ["Yara M.", "YM-011", "2 days ago", DEMO_OBSERVATIONS.steady.en],
        ],
      },
      requests: {
        title: "Requests",
        description: "Patients proposed to you",
        waiting: "2 patient requests waiting for your answer",
        note: "Accept or decline to start care. Nothing is shared until you do.",
        items: [
          ["Adam T.", "AT-003", "Referred after a first screening", "Waiting 1 day"],
          ["Nour S.", "NS-030", "Mira orientation completed", "Waiting 3 hours"],
        ],
        primary: "Proposed as primary",
        accept: "Accept",
        decline: "Decline",
        accepted: "Added to your patients",
      },
      patient: {
        back: "Patients",
        name: DEMO_PATIENT.shortName.en,
        code: DEMO_PATIENT.code,
        chips: ["Primary clinician"],
        statusTitle: "Clinical status",
        facts: [
          ["Status", "Priority"],
          ["Shared with you", "Mood, sleep"],
          ["Following", "8 weeks"],
          ["Language", "EN"],
        ],
        tabs: ["Overview", "Life chart", "Assessments", "Notes"],
        chartTitle: "Mood against the usual range",
        baseline: "Usual range",
        verdict: "Within range this month, one dip in week 3",
        signals: ["Sleep", "Focus", "Energy"],
        alertsTitle: "Open alerts",
        alert: DEMO_OBSERVATIONS.sleep.en,
        notShared: "Not shared by the patient: journal entries. Journal themes appear only if the patient switches sharing on. Safety alerts always reach you.",
      },
      report: {
        title: "Monthly reports",
        description: "Read, annotate and acknowledge",
        patient: DEMO_PATIENT.shortName.en,
        headline: "Monthly summary",
        period: "This month",
        sections: ["Trend", "Journal themes", "Goals"],
        annotate: "Your annotation",
        annotation: "Discuss the sleep routine at the next session.",
        acknowledge: "Acknowledge",
        acknowledged: "Acknowledged",
      },
    },
    requestAccess: "Apply for access",
  },
};

const ar: AgentPagesCopy = {
  mira: {
    seo: {
      title: "ميرا: توجيه في دقيقتين لفرط الحركة وثنائي القطب والذهان",
      description:
        "ميرا مساعدة SynQ بالذكاء الاصطناعي: استبيان موجَّه في دقيقتين مبني على أدوات الفحص ASRS وMDQ وPQ-B لفرط الحركة وثنائي القطب والذهان. ليس تشخيصاً.",
    },
    hero: {
      eyebrow: "ميرا · مساعدة التوجيه بالذكاء الاصطناعي",
      titleA: "ميرا: محادثة أولى في دقيقتين",
      titleB: "قبل لقائك بمختصك.",
      body: "مساعدة SynQ بالذكاء الاصطناعي لخطوتك الأولى: استبيان موجَّه في دقيقتين، مكتوب على شكل محادثة، مبني على أدوات فحص يستخدمها المختصون (ASRS وMDQ وPQ-B). تخرج بملخص تناقشه مع مختص. ميرا برنامج وليست شخصاً، ولا تشخّص.",
      primary: "ابدأ مع ميرا",
      secondary: "اكتشف كيف تعمل",
    },
    stats: [
      ["~2", "دقائق"],
      ["3", "حالات مشمولة"],
      ["1", "مرة، في البداية"],
    ],
    role: {
      eyebrow: "ما تفعله ميرا",
      titleA: "ما يحدث",
      titleB: "خلال المحادثة.",
      items: [
        ["أسئلة يومية", "مواقف يومية وأسئلة سريعة، على مهلك.", "أسئلة"],
        ["أدوات فحص معروفة", "أسئلة مقتبسة من ASRS v1.1 (فرط الحركة لدى البالغين) وMDQ (ثنائي القطب) وPQ-B (الذهان)، تُطرح كمحادثة.", "أدوات"],
        ["خطوة تالية مقترحة", "تُلخَّص إجاباتك حسب كل مجال، مع خطوة تالية مقترحة تناقشها مع مختصك.", "الخطوة التالية"],
        ["فحص الأمان", "إن أشارت إجابة إلى أنك قد تكون في خطر، تعرض ميرا أرقام الطوارئ فوراً، وتنبّه مختصك إن كنت قد ربطت حسابك بمختص.", "أمان"],
        ["ملخص لمختصك", "أهم ما في إجاباتك، لتقرأه مع مختصك. لا يُشارَك إلا إن اخترت.", "ملخص"],
        ["خاصة وبلغتين", "العربية أو الإنجليزية. محفوظة في حسابك وخاصة افتراضياً.", "خاص"],
      ],
    },
    flow: {
      eyebrow: "كيف تعمل ميرا",
      titleA: "من التحية إلى",
      titleB: "خطوة تالية واضحة.",
      stepLabel: "الخطوة",
      steps: [
        ["ابدأ بالتحية", "اسمك الأول فقط."],
        ["تحدّث عن أيامك", "أربعة فصول قصيرة، بكلماتك."],
        ["الأمان حاضر دائماً", "إن أشارت إجابة إلى خطر، ترى أرقام الطوارئ فوراً."],
        ["تلقَّ ملخصك", "إجاباتك حسب كل مجال، وخطوة تالية مقترحة."],
      ],
    },
    trust: {
      eyebrow: "حدود واضحة",
      titleA: "توجيه،",
      titleB: "وليس تشخيصاً.",
      doesTitle: "ما تفعله ميرا",
      does: ["أسئلة مبنية على أدوات معروفة", "ملخص بلغة بسيطة", "اقتراح خطوة تالية", "أرقام الطوارئ فور أن تكون في خطر"],
      doesNotTitle: "ما لا تفعله ميرا",
      doesNot: ["لا تشخّص", "لا توصي بعلاج أو دواء", "لا تحلّ محل المختص", "لا تشارك دون موافقتك"],
      note: "في حالات الطوارئ، تواصل فوراً مع خدمات الطوارئ المحلية أو مع مختص مؤهل.",
    },
    handoff: { eyebrow: "بعد ميرا", title: "تعرّف على لومينا.", body: "مساحتك اليومية: فحص ومفكرة ونطاقك المعتاد.", cta: "اكتشف لومينا" },
    cta: {
      eyebrow: "ابدأ حين تكون مستعداً",
      titleA: "دقيقتان،",
      titleB: "ثم حديث مع مختصك.",
      body: "أنشئ حسابك وامنح موافقتك، فيُفتح التوجيه فوراً. واربط حسابك بمختص لاحقاً، متى اخترت.",
      primary: "ابدأ مع ميرا",
      benefits: ["مفتوحة للبالغين، دون إحالة", "خاص افتراضياً", "ملخص لمختصك"],
    },
    preview: {
      caption: "توضيحي — محتوى تجريبي",
      tools: ["ASRS · فرط الحركة", "MDQ · ثنائي القطب", "PQ-B · الذهان"],
      chat: {
        title: "التوجيه",
        chapter: "المساء",
        question: "كم مرة تخرج للمشي خلال الأسبوع؟",
        answer: "عدة مرات — ربما مرتين في الأسبوع.",
        typing: "السؤال التالي…",
      },
      chapters: ["الصباح", "منتصف النهار", "المساء", "الصوت الداخلي"],
      safetyChip: "الأمان · لا مؤشرات عاجلة",
      screens: {
        hello: { greeting: "مرحباً، أنا ميرا.", ask: "بماذا تحب أن أناديك؟", name: DEMO_PATIENT.firstName.ar, cta: "متابعة" },
        days: { chapter: "المساء", question: "كم مرة تخرج للمشي خلال الأسبوع؟", options: ["أبداً", "أحياناً", "كثيراً"] },
        safety: { title: "فحص الأمان", status: "تصغي", ok: "لا مؤشرات عاجلة" },
        result: {
          title: "توجيهك",
          signalsTitle: "الإشارات المرصودة",
          areas: ["المزاج والطاقة", "التركيز والانتباه", "الإدراك والمعتقدات"],
          levels: ["إشارة أوضح", "إشارة متوسطة", "إشارة محدودة"],
          note: "ليس تشخيصاً. يقرؤه معك مختص.",
          review: "مراجعة المختص",
          reviewValue: "موصى بها",
          download: "نزّل التقرير",
        },
      },
    },
  },
  lumina: {
    seo: {
      title: "لومينا: متابعة يومية للمزاج ومفكرة خاصة",
      description:
        "تابع مزاجك وطاقتك وتركيزك وتوترك ونومك في 30 ثانية يومياً، واحتفظ بمفكرة خاصة، وشارك ملخصاً شهرياً متى اخترت.",
    },
    hero: {
      eyebrow: "لومينا · الفحص اليومي والمفكرة",
      titleA: "لومينا: فحص يومي في 30 ثانية",
      titleB: "ومفكرة خاصة.",
      body: "الجزء الذي تستخدمه كل يوم في SynQ: فحص في 30 ثانية للمزاج والطاقة والتركيز والتوتر والنوم، ومفكرة خاصة. ومع مرور الأيام تُظهر لومينا نطاقك المعتاد فتبرز التغيّرات، وتُعدّ ملخصاً شهرياً تختار أنت مشاركته.",
      primary: "سجّل الدخول إلى لومينا",
      secondary: "اكتشف كيف تعمل",
    },
    stats: [
      ["5", "أسئلة يومياً"],
      ["30", "يوماً في كل ملخص"],
      ["1", "ملخص شهرياً"],
    ],
    role: {
      eyebrow: "ما تحمله لومينا",
      titleA: "ستة أجزاء،",
      titleB: "وروتين يومي واحد.",
      items: [
        ["استقبال بسيط", "تفتح على حالك اليوم، لا على جدار من الأرقام.", "اليوم"],
        ["الفحص اليومي", "المزاج والطاقة والتركيز والتوتر والنوم. ثوانٍ، لا استمارات.", "فحص"],
        ["المفكرة الذكية", "اكتب بالعربية الخليجية أو الإنجليزية أو بهما معاً. يقرأ الذكاء الاصطناعي في لومينا مدخلاتك ليستخرج المواضيع والمشاعر، ولا يصنّفك أبداً. لا يرى مختصك هذه المواضيع إلا إن فعّلت المشاركة. والمدخلات التي تجعلها خاصة تُحلَّل لمتابعتك الشخصية ولاكتشاف الطوارئ فقط.", "مفكرة"],
        ["نطاقك المعتاد", "أنت مقارنةً بنفسك. يتشكّل مع تراكم فحوصاتك، وحتى ذلك الحين تعرض لومينا أيامك ببساطة.", "النطاق المعتاد"],
        ["أهداف مرنة", "منجزة أو جزئية أو فائتة: كل يوم يُحسب ولا حكم على أحد.", "أهداف"],
        ["ملخص شهري بيدك", "اتجاهات الشهر ومواضيع المفكرة والأهداف، مع ما تستطيع البيانات إظهاره وما لا تستطيع. لا يراه مختصك إلا إن فعّلت المشاركة.", "ملخص"],
      ],
    },
    flow: {
      eyebrow: "يوم مع لومينا",
      titleA: "ثوانٍ كل يوم،",
      titleB: "وشهر أوضح.",
      stepLabel: "الخطوة",
      steps: [
        ["سجّل يومك", "خمسة أسئلة سريعة ببضع لمسات. هذا هو الروتين كله."],
        ["اكتب بحرية", "بالعربية الخليجية أو الإنجليزية أو بهما، بكلماتك."],
        ["الصورة تتشكّل", "نطاقك المعتاد واتجاهاتك والأنماط التي تستحق الانتباه."],
        ["شارك بالاختيار", "ملخص شهري لمختصك، حين تفعّله فقط."],
      ],
    },
    trust: {
      eyebrow: "بياناتك، وقرارك",
      titleA: "ما تفعله لومينا،",
      titleB: "وما لا تفعله أبداً.",
      doesTitle: "ما تفعله لومينا",
      does: ["تقارنك بنفسك", "تُظهر ما يستند إليه كل ملخص", "تصف الأنماط لا الأسباب", "لا تشارك إلا بموافقتك"],
      doesNotTitle: "ما لا تفعله لومينا",
      doesNot: ["لا تشخّص ولا تصنّف", "لا تقيّمك مقارنةً بغيرك", "لا تحلّ محل مختصك", "لا تشارك مفكرتك دون موافقتك"],
      note: "لومينا ليست خدمة طوارئ. إن أشار ما تكتبه إلى أنك قد تكون في خطر، تعرض لومينا أرقام الطوارئ، وتنبّه مختصك إن كنت قد ربطت حسابك بمختص. وإن كنت في خطر الآن، تواصل فوراً مع خدمات الطوارئ المحلية.",
    },
    handoff: { eyebrow: "قبل لومينا", title: "ابدأ مع ميرا.", body: "توجيه خاص في نحو دقيقتين، يُجرى مرة واحدة مع حسابك.", cta: "تعرّف على ميرا" },
    cta: {
      eyebrow: "اجعل أيامك محسوبة",
      titleA: "تُفتح لومينا",
      titleB: "بعد محادثتك الأولى.",
      body: "لومينا جزء من حسابك في SynQ. وبعد اكتمال توجيه ميرا، تُفتح مساحتك اليومية.",
      primary: "سجّل الدخول إلى لومينا",
      benefits: ["فحص يومي ومفكرة", "خاص في التصميم", "أنت تقرر ما يُشارَك"],
    },
    tracks: {
      eyebrow: "ثلاث حالات، خيط يومي واحد",
      titleA: "مصمَّمة حول",
      titleB: "طريقة عيشك.",
      intro: "تتكيّف لومينا مع الحالات الثلاث التي تدعمها SynQ. وأياً كانت الحالة، يبقى الإيقاع اليومي نفسه — ويبقى المختص هو المسؤول عن الرعاية.",
      sharedTitle: "النواة اليومية نفسها للجميع",
      sharedLine: "اضطراب فرط الحركة وتشتت الانتباه والاضطراب ثنائي القطب والذهان تتشارك روتيناً بسيطاً واحداً.",
      mood: {
        title: "كيف حالك اليوم؟",
        prompt: "اضغط على الوجه المناسب. لا توجد إجابة خاطئة.",
        levels: ["أقل بكثير", "أقل", "كالمعتاد", "أعلى", "أعلى بكثير"],
        messages: [
          "أقل بكثير من المعتاد. سجّلنا ذلك، ولست وحدك معه.",
          "أقل قليلاً من المعتاد. تكفي خطوة صغيرة اليوم.",
          "كالمعتاد. وهذا مهم أيضاً.",
          "أعلى قليلاً من المعتاد. انتبه إلى نومك الليلة.",
          "أعلى بكثير من المعتاد. النوم أولاً الليلة.",
        ],
        saved: "تم الحفظ لليوم",
      },
      cards: [
        {
          tag: "فرط الحركة وتشتت الانتباه · ثنائي القطب · الذهان",
          title: "سبارك، منظّمك اليومي",
          line: "سبارك مساعد الذكاء الاصطناعي داخل لومينا: يساعدك على تنظيم يومك وإدارة مهامك، ويخفّف الإيقاع حين يحتاج نومك أو طاقتك إلى الراحة.",
          points: ["خطّط ورتّب أولويات يومك", "حوّل المهام الكبيرة إلى خطوات صغيرة قابلة للتنفيذ", "تذكيرات لطيفة دون أي ضغط", "أيام أخف حين تكون طاقتك منخفضة"],
        },
        {
          tag: "ثنائي القطب · الذهان",
          title: "التثقيف النفسي والإدارة الذاتية",
          line: "مكتبة قراءات قصيرة مأخوذة من مصادر منظمة الصحة العالمية وNIMH وNICE وNHS، لفهم حالتك، وممارسة استراتيجيات التكيّف، والتعرّف على محفّزاتك الخاصة.",
          points: ["تثقيف نفسي بلغة بسيطة", "استراتيجيات تكيّف يمكنك ممارستها", "الوعي بالمحفّزات والإنذارات المبكرة", "قراءات تُختار من فحوصاتك اليومية"],
        },
      ],
      demo: {
        spark: {
          heading: "يومك مع سبارك",
          tasks: ["الردّ على العيادة", "تحضير اجتماع الغد", "مشي لمدة 10 دقائق"],
          steps: ["افتح ملاحظاتك", "اختر ثلاث نقاط", "أرسلها إلى نفسك"],
          reminder: "تذكير · 4:00 مساءً · تحضير اجتماع الغد",
          tip: "نصيحة: ابدأ بأصغر خطوة. خمس دقائق تكفي.",
        },
        library: {
          heading: "المكتبة",
          items: [
            ["فهم محفّزاتك", "قراءة 5 دقائق"],
            ["تمرين تثبيت", "استراتيجية تأقلم"],
            ["النوم والمزاج", "تثقيف نفسي"],
          ],
          breathe: "تنفّس",
        },
      },
    },
    preview: {
      caption: "توضيحي — محتوى تجريبي",
      signals: ["المزاج", "الطاقة", "التركيز", "التوتر", "النوم"],
      today: "اليوم",
      saved: "تم الحفظ",
      greeting: "مساء الخير",
      views: {
        checkin: { title: "فحص اليوم" },
        journal: {
          title: "المفكرة الذكية",
          entry: "نمتُ سيئاً مرة أخرى، لكن مشي الصباح ساعدني. ما زال العمل يبدو ثقيلاً.",
          themes: ["النوم", "العمل", "المشي"],
          note: "مواضيع ومشاعر — وليس تشخيصاً",
        },
        trend: { title: "آخر 30 يوماً", baseline: "نطاقك المعتاد", today: "اليوم", verdict: "ضمن نطاقك المعتاد", consistency: "الانتظام" },
        report: { title: "التقرير الشهري", sections: ["الاتجاهات", "الأدلة", "حدود البيانات"], share: "شارك مع مختصي", consent: "بموافقتك فقط" },
      },
      bento: { goals: "أهداف اليوم", week: "هذا الأسبوع" },
      home: {
        wellbeing: "حالك اليوم",
        wellbeingLine: "نظرة سريعة على حالك",
        levels: ["أقل", "كالمعتاد", "أعلى"],
        signalsTitle: "إشارات حديثة",
        signals: ["نومك تحسّن هذا الأسبوع", "مزاجك مستقر منذ سبعة أيام", "تركيزك أعلى في الصباح"],
        planTitle: "خطة اليوم",
        plan: ["تمرين تنفّس", "ضوء الصباح", "دوّن أفكارك"],
        nextTitle: "ضمن نطاقك المعتاد",
        nextLine: "لا شيء يستدعي تصرفاً اليوم.",
      },
    },
  },
  psy: {
    seo: {
      title: "برنامج للمختصين في فرط الحركة وثنائي القطب والذهان",
      description:
        "المركز السريري للمختصين المرخّصين في الإمارات وتونس: لا ترى إلا ما اختار كل مريض مشاركته، مع تنبيهات السلامة وأدلتها. وليس تشخيصاً أبداً.",
    },
    hero: {
      eyebrow: "المركز السريري · رعاية بالموافقة",
      titleA: "انظر ما تغيّر منذ الزيارة الأخيرة،",
      titleB: "فقط ما اختار مريضك مشاركته.",
      body: "منصة ويب للمختصين المرخّصين في الإمارات وتونس. يختارك المرضى، ولا ترى إلا ما يشاركه كل منهم، مع تنبيهات السلامة وأدلتها. يراجع فريق SynQ كل طلب انضمام، ويبقى القرار لك دائماً.",
      primary: "سجّل الدخول إلى المركز السريري",
      secondary: "اكتشف كيف يعمل",
    },
    stats: [
      ["3", "مسارات رعاية"],
      ["30", "يوماً في كل ملخص"],
      ["1", "ملخص لكل مريض شهرياً"],
    ],
    role: {
      eyebrow: "ما يضمّه المركز السريري",
      titleA: "ما تراه",
      titleB: "لكل مريض.",
      items: [
        ["طلبات المرضى", "يختار المريض مختصه، وتختار أنت حالاتك. لا يُشارَك شيء قبل أن تقبل.", "الطلبات"],
        ["تنبيهات سريرية", "إشارة خارج النطاق المعتاد لمريض ما تصلك مع الأدلة التي وراءها.", "التنبيهات"],
        ["ملفات المرضى", "النطاق المعتاد والاتجاهات وما وجده توجيه ميرا، في سجل واحد.", "المرضى"],
        ["الجلسات والتغطية", "جدولة وتحضير ومتابعة، مع رؤية من يغطي مكانك عند غيابك.", "الجلسات"],
        ["تقارير شهرية", "اقرأ ما شاركه المريض ثم راجعه وعلّق عليه.", "التقارير"],
        ["ملاحظات منظّمة", "ملاحظاتك السريرية بجانب مواضيع المفكرة التي اختار المريض مشاركتها.", "الملاحظات"],
      ],
    },
    flow: {
      eyebrow: "يوم في المركز السريري",
      titleA: "من طلب جديد إلى",
      titleB: "ملاحظة في السجل.",
      stepLabel: "الخطوة",
      steps: [
        ["اقبل طلباً", "مريض يطلب مشاركة بياناته معك. أنت تقرر من ينضم إلى حالاتك."],
        ["انظر ما تغيّر", "التنبيهات وجلسات اليوم أولاً، كي لا ينتظر شيء دون أن يُرى."],
        ["اقرأ الصورة", "النطاق المعتاد والاتجاهات والإشارات لمريض واحد، مقارنةً بنطاقه هو."],
        ["راجع وعلّق", "تقرير شهري تقرؤه وتعلّق عليه. يبقى القرار لك."],
      ],
    },
    trust: {
      eyebrow: "حدود واضحة",
      titleA: "دعم للحكم السريري،",
      titleB: "لا بديل عنه.",
      doesTitle: "ما يفعله المركز السريري",
      does: ["يعرض ما يشاركه المرضى فقط", "يرفع الإشارات مع أدلتها", "يقارن كل مريض بنطاقه المعتاد", "يحفظ ملاحظاتك وتعليقاتك"],
      doesNotTitle: "ما لا يفعله المركز السريري",
      doesNot: ["لا يشخّص", "لا يصف دواءً ولا يوصي بعلاج", "لا يحلّ محل حكم المختص", "لا يشارك بيانات دون موافقة"],
      note: "المركز السريري واجهة دعم سريري وليس خدمة طوارئ. في حال الخطر الفوري، تواصل مع خدمات الطوارئ المحلية.",
    },
    handoff: { eyebrow: "ما يستخدمه مرضاك", title: "تعرّف على لومينا.", body: "الفحص اليومي والمفكرة اللذان يحتفظ بهما مرضاك، ولا يشاركونهما معك إلا بالاختيار.", cta: "تعرّف على لومينا" },
    cta: {
      eyebrow: "للمختصين المرخّصين",
      titleA: "قدّم طلبك",
      titleB: "كمختص.",
      body: "للمختصين المرخّصين في الإمارات وتونس. أرسل طلبك: يراجعه فريق SynQ ويرد عليك بالبريد الإلكتروني.",
      primary: "سجّل الدخول إلى المركز السريري",
      benefits: ["مشاركة بموافقة المريض", "تنبيهات مع الأدلة", "تقارير شهرية"],
    },
    preview: {
      caption: "شاشات توضيحية من تطبيق المختص بمحتوى تجريبي. لا مرضى حقيقيين.",
      shared: "شاركه المريض",
      greeting: "اليوم",
      summary: "تنبيه واحد عالي الأولوية و3 جلسات",
      clinician: [DEMO_CLINICIAN.fullName.ar, DEMO_CLINICIAN.role.ar],
      search: "ابحث عن مريض أو جلسة…",
      nav: [
        ["مساحة العمل", ["نظرة عامة", "الطلبات", "التنبيهات", "المرضى", "الجلسات"]],
        ["السجلات السريرية", ["التقييمات", "التقارير الشهرية", "الملاحظات"]],
        ["العيادة", ["التغطية", "الإشعارات"]],
      ],
      settings: "الإعدادات",
      triage: ["3 تنبيهات بانتظار الفرز", "افتح قائمة الفرز"],
      actions: ["الفرز", "جدولة"],
      period: "30 يوماً",
      kpis: [
        ["تنبيهات مفتوحة", "3", "2 جديدان مقابل 30 يوماً سابقة"],
        ["مرضى نشطون", "12", "9 متفاعلين مقابل 30 يوماً سابقة"],
        ["جلسات مكتملة", "38", "مقابل 30 يوماً سابقة"],
        ["مراجعات معلّقة", "4", "تقييمان · تقريران شهريان"],
      ],
      activity: { title: "النشاط السريري", description: "آخر 30 يوماً", tabs: ["الجلسات", "التنبيهات", "نشاط المرضى"], legend: ["مكتملة", "مجدولة", "ملغاة"] },
      risk: { title: "الحالات حسب الوضع", description: "12 مريضاً في رعايتك", labels: ["أولوية", "متابعة", "مستقر"], worsened: "مريض واحد ساءت حالته منذ الأسبوع الماضي" },
      attention: {
        title: "يحتاج انتباهك",
        description: "تنبيهات وتقارير ذات أولوية ومراجعات معلّقة",
        items: [
          [DEMO_OBSERVATIONS.sleep.ar, `${DEMO_PATIENT.shortName.ar} · قبل ساعتين`, "عالٍ"],
          [DEMO_OBSERVATIONS.checkinsPaused.ar, "عمر ر. · قبل 5 ساعات", "متوسط"],
          ["تقرير شهري ذو أولوية", "لينا ب. · قبل يوم", "أولوية"],
          ["تقييم بانتظار المراجعة", "توجيه ميرا · قبل يوم", "مراجعة"],
        ],
      },
      agenda: {
        title: "جدول الجلسات",
        description: "الجلسات القادمة",
        today: "اليوم",
        items: [
          ["09:30", DEMO_PATIENT.shortName.ar, "متابعة · 45 دقيقة"],
          ["11:00", "آدم ت.", "أولى · 60 دقيقة"],
          ["14:15", "عمر ر.", "متابعة · 30 دقيقة"],
        ],
      },
      patients: {
        title: "المرضى ذوو الأولوية",
        description: "مرتّبون حسب الحالة والتنبيهات المفتوحة",
        all: "الكل",
        columns: ["المريض", "الحالة", "ملاحظة مشارَكة", "تنبيهات مفتوحة", "آخر نشاط"],
        rows: [
          [DEMO_PATIENT.shortName.ar, DEMO_PATIENT.code, "قبل ساعتين", DEMO_OBSERVATIONS.sleep.ar],
          ["عمر ر.", "OR-007", "قبل 5 ساعات", DEMO_OBSERVATIONS.checkinsPaused.ar],
          ["لينا ب.", "LB-021", "قبل يوم", DEMO_OBSERVATIONS.moodLower.ar],
          ["يارا م.", "YM-011", "قبل يومين", DEMO_OBSERVATIONS.steady.ar],
        ],
      },
      requests: {
        title: "الطلبات",
        description: "مرضى اقتُرحوا عليك",
        waiting: "طلبان من مرضى بانتظار ردّك",
        note: "اقبل أو ارفض لبدء الرعاية. لا يُشارَك شيء قبل ذلك.",
        items: [
          ["آدم ت.", "AT-003", "محال بعد فحص أولي", "ينتظر منذ يوم"],
          ["نور س.", "NS-030", "أكمل توجيه ميرا", "ينتظر منذ 3 ساعات"],
        ],
        primary: "مقترح كمختص أساسي",
        accept: "قبول",
        decline: "رفض",
        accepted: "أُضيف إلى مرضاك",
      },
      patient: {
        back: "المرضى",
        name: DEMO_PATIENT.shortName.ar,
        code: DEMO_PATIENT.code,
        chips: ["المختص الأساسي"],
        statusTitle: "الحالة السريرية",
        facts: [
          ["الحالة", "أولوية"],
          ["مُشارَك معك", "المزاج، النوم"],
          ["المتابعة", "8 أسابيع"],
          ["اللغة", "EN"],
        ],
        tabs: ["نظرة عامة", "الخط الحياتي", "التقييمات", "الملاحظات"],
        chartTitle: "المزاج مقابل النطاق المعتاد",
        baseline: "النطاق المعتاد",
        verdict: "ضمن النطاق هذا الشهر، مع هبوط واحد في الأسبوع الثالث",
        signals: ["النوم", "التركيز", "الطاقة"],
        alertsTitle: "تنبيهات مفتوحة",
        alert: DEMO_OBSERVATIONS.sleep.ar,
        notShared: "لم يُشارَك من قبل المريض: مدخلات المفكرة. لا تظهر مواضيع المفكرة إلا إن فعّل المريض المشاركة. تنبيهات السلامة تصلك دائماً.",
      },
      report: {
        title: "التقارير الشهرية",
        description: "اقرأ وعلّق وأقرّ",
        patient: DEMO_PATIENT.shortName.ar,
        headline: "ملخص شهري",
        period: "هذا الشهر",
        sections: ["الاتجاه", "مواضيع المفكرة", "الأهداف"],
        annotate: "تعليقك",
        annotation: "مناقشة روتين النوم في الجلسة القادمة.",
        acknowledge: "إقرار",
        acknowledged: "تم الإقرار",
      },
    },
    requestAccess: "قدّم طلب انضمام",
  },
};

const fr: AgentPagesCopy = {
  mira: {
    seo: {
      title: "Mira : orientation TDAH, bipolaire et psychose en 2 minutes",
      description:
        "Un questionnaire guidé de 2 minutes sur le TDAH, le trouble bipolaire et la psychose, fondé sur les outils de dépistage ASRS, MDQ et PQ-B. Une orientation, pas un diagnostic.",
    },
    hero: {
      eyebrow: "Mira · Assistante d'orientation par IA",
      titleA: "Mira : une première conversation de 2 minutes",
      titleB: "avant de voir votre clinicien.",
      body: "L'assistante IA de SynQ pour votre premier pas : un questionnaire guidé de deux minutes, présenté comme une discussion, fondé sur des outils de dépistage utilisés par les cliniciens (ASRS, MDQ, PQ-B). Vous repartez avec un résumé à discuter avec un clinicien. Mira est un logiciel, pas une personne, et ne pose aucun diagnostic.",
      primary: "Commencer avec Mira",
      secondary: "Voir comment ça marche",
    },
    stats: [
      ["~2", "minutes"],
      ["3", "troubles couverts"],
      ["1", "fois, au départ"],
    ],
    role: {
      eyebrow: "Ce que fait Mira",
      titleA: "Ce qui se passe",
      titleB: "dans la conversation.",
      items: [
        ["Des questions du quotidien", "Des situations de tous les jours et des questions rapides, à votre rythme.", "Questions"],
        ["Des outils de dépistage reconnus", "Des questions adaptées de l'ASRS v1.1 (TDAH de l'adulte), du MDQ (trouble bipolaire) et du PQ-B (psychose), posées sous forme de conversation.", "Outils"],
        ["Une prochaine étape suggérée", "Vos réponses sont résumées par domaine, avec une prochaine étape à discuter avec votre clinicien.", "Étape suivante"],
        ["Vérification de sécurité", "Si une réponse laisse penser que vous pourriez être en danger, Mira affiche aussitôt les numéros d'urgence et prévient votre clinicien si vous en avez relié un.", "Sécurité"],
        ["Un résumé pour votre clinicien", "L'essentiel de vos réponses, à lire avec votre clinicien. Partagé uniquement si vous le décidez.", "Résumé"],
        ["Privé, bilingue", "En anglais ou en arabe. Enregistré dans votre compte, privé par défaut.", "Privé"],
      ],
    },
    flow: {
      eyebrow: "Comment fonctionne Mira",
      titleA: "De la présentation à",
      titleB: "une étape suivante claire.",
      stepLabel: "Étape",
      steps: [
        ["Dites bonjour", "Un simple prénom."],
        ["Parlez de vos journées", "Quatre courts chapitres, avec vos propres mots."],
        ["La sécurité reste active", "Si une réponse laisse penser à un danger, les numéros d'urgence s'affichent aussitôt."],
        ["Recevez votre résumé", "Vos réponses par domaine, et une étape suivante suggérée."],
      ],
    },
    trust: {
      eyebrow: "Des limites claires",
      titleA: "Une orientation,",
      titleB: "pas un diagnostic.",
      doesTitle: "Mira fait",
      does: ["Des questions fondées sur des outils reconnus", "Un résumé en langage clair", "Une suggestion d'étape suivante", "Affiche les numéros d'urgence dès que vous pourriez être en danger"],
      doesNotTitle: "Mira ne fait jamais",
      doesNot: ["De diagnostic", "De recommandation de traitement ou de médicament", "De remplacement d'un clinicien", "De partage sans votre consentement"],
      note: "En cas d'urgence, contactez immédiatement les services d'urgence locaux ou un professionnel de santé habilité.",
    },
    handoff: { eyebrow: "Après Mira", title: "Découvrez Lumina.", body: "Votre espace au quotidien : point quotidien, journal, votre plage habituelle.", cta: "Découvrir Lumina" },
    cta: {
      eyebrow: "Commencez quand vous êtes prêt",
      titleA: "Deux minutes,",
      titleB: "puis une conversation avec votre clinicien.",
      body: "Créez votre compte, donnez votre consentement, et l'orientation s'ouvre aussitôt. Reliez un clinicien plus tard, quand vous le souhaitez.",
      primary: "Commencer avec Mira",
      benefits: ["Ouvert aux adultes, sans orientation préalable", "Privé par défaut", "Un résumé pour votre clinicien"],
    },
    preview: {
      caption: "Illustration — contenu d'exemple",
      tools: ["ASRS · TDAH", "MDQ · Bipolaire", "PQ-B · Psychose"],
      chat: {
        title: "Orientation",
        chapter: "Soir",
        question: "À quelle fréquence sortez-vous marcher dans la semaine ?",
        answer: "Quelques fois, peut-être deux fois par semaine.",
        typing: "Question suivante…",
      },
      chapters: ["Matin", "Midi", "Soir", "Voix intérieure"],
      safetyChip: "Sécurité · aucun signal urgent",
      screens: {
        hello: { greeting: "Bonjour, je suis Mira.", ask: "Comment dois-je vous appeler ?", name: DEMO_PATIENT.firstName.en, cta: "Continuer" },
        days: { chapter: "Soir", question: "À quelle fréquence sortez-vous marcher dans la semaine ?", options: ["Jamais", "Parfois", "Souvent"] },
        safety: { title: "Vérification de sécurité", status: "À l'écoute", ok: "Aucun signal urgent" },
        result: {
          title: "Votre orientation",
          signalsTitle: "Signaux observés",
          areas: ["Humeur et énergie", "Concentration et attention", "Perceptions et croyances"],
          levels: ["Signal plus marqué", "Signal modéré", "Signal limité"],
          note: "Ce n'est pas un diagnostic. Un clinicien le lit avec vous.",
          review: "Revue par un clinicien",
          reviewValue: "Recommandée",
          download: "Télécharger le rapport",
        },
      },
    },
  },
  lumina: {
    seo: {
      title: "Lumina : suivi quotidien de l'humeur et journal privé",
      description:
        "Suivez humeur, énergie, concentration, stress et sommeil en 30 secondes par jour, tenez un journal privé et ne partagez un résumé mensuel que si vous le souhaitez.",
    },
    hero: {
      eyebrow: "Lumina · Point quotidien et journal",
      titleA: "Lumina : un point quotidien de 30 secondes",
      titleB: "et un journal privé.",
      body: "La partie de SynQ que vous utilisez chaque jour : un point de 30 secondes sur l'humeur, l'énergie, la concentration, le stress et le sommeil, et un journal privé. Au fil des jours, Lumina montre votre plage habituelle pour que les changements ressortent, et prépare un résumé mensuel que vous choisissez ou non de partager.",
      primary: "Se connecter à Lumina",
      secondary: "Voir comment ça marche",
    },
    stats: [
      ["5", "questions par jour"],
      ["30", "jours dans chaque résumé"],
      ["1", "résumé par mois"],
    ],
    role: {
      eyebrow: "Ce que contient Lumina",
      titleA: "Six éléments,",
      titleB: "une seule routine quotidienne.",
      items: [
        ["Un accueil simple", "S'ouvre sur votre état du jour, pas sur un mur de chiffres.", "Aujourd'hui"],
        ["Point quotidien", "Humeur, énergie, concentration, stress et sommeil. Quelques secondes, pas des formulaires.", "Point quotidien"],
        ["Journal intelligent", "Écrivez en anglais, en arabe du Golfe ou les deux. L'IA de Lumina lit vos notes pour repérer des thèmes et des émotions ; elle ne vous étiquette jamais. Votre clinicien ne voit ces thèmes que si vous activez le partage. Les notes privées ne sont analysées que pour votre propre suivi et la détection des urgences.", "Journal"],
        ["Votre plage habituelle", "Vous, comparé à vous-même. Elle se dessine à mesure que vos points quotidiens s'accumulent ; d'ici là, Lumina affiche simplement vos journées.", "Plage habituelle"],
        ["Des objectifs souples", "Atteint, en partie ou manqué : chaque jour compte et aucun ne vous juge.", "Objectifs"],
        ["Un résumé mensuel que vous contrôlez", "Les tendances du mois, les thèmes du journal et les objectifs, avec ce que les données peuvent et ne peuvent pas montrer. Votre clinicien ne le voit que si vous activez le partage.", "Résumé"],
      ],
    },
    flow: {
      eyebrow: "Une journée avec Lumina",
      titleA: "Quelques secondes par jour,",
      titleB: "un mois plus clair.",
      stepLabel: "Étape",
      steps: [
        ["Faites le point", "Cinq questions rapides, quelques touches. C'est toute la routine."],
        ["Écrivez librement", "En anglais, en arabe du Golfe ou les deux, avec vos propres mots."],
        ["Voyez le tableau se dessiner", "Votre plage habituelle, vos tendances et les schémas qui méritent attention."],
        ["Partagez si vous le souhaitez", "Un résumé mensuel pour votre clinicien, seulement si vous l'activez."],
      ],
    },
    trust: {
      eyebrow: "Vos données, votre choix",
      titleA: "Ce que fait Lumina,",
      titleB: "et ne fait jamais.",
      doesTitle: "Lumina fait",
      does: ["Vous compare à vous-même", "Montre sur quoi repose chaque résumé", "Décrit des schémas, pas des causes", "Ne partage qu'avec votre consentement"],
      doesNotTitle: "Lumina ne fait jamais",
      doesNot: ["De diagnostic ni d'étiquette", "De comparaison avec les autres", "De remplacement de votre clinicien", "De partage de votre journal sans votre consentement"],
      note: "Lumina n'est pas un service d'urgence. Si ce que vous écrivez laisse penser que vous pourriez être en danger, Lumina affiche les numéros d'urgence et prévient votre clinicien si vous en avez relié un. Si vous êtes en danger maintenant, contactez sans attendre les services d'urgence locaux.",
    },
    handoff: { eyebrow: "Avant Lumina", title: "Commencez avec Mira.", body: "Une orientation privée en deux minutes environ, réalisée une seule fois avec votre compte.", cta: "Découvrir Mira" },
    cta: {
      eyebrow: "Faites compter vos journées",
      titleA: "Lumina s'ouvre",
      titleB: "après votre première conversation.",
      body: "Lumina fait partie de votre compte SynQ. Une fois l'orientation de Mira terminée, votre espace quotidien s'ouvre.",
      primary: "Se connecter à Lumina",
      benefits: ["Point quotidien et journal", "Privé par conception", "Vous décidez de ce qui est partagé"],
    },
    tracks: {
      eyebrow: "Trois troubles, un fil quotidien",
      titleA: "Pensé autour de",
      titleB: "votre façon de vivre.",
      intro: "Lumina s'adapte aux trois troubles pris en charge par SynQ. Quel que soit le trouble, le rythme quotidien reste le même, et un clinicien garde la responsabilité des soins.",
      sharedTitle: "Le même socle quotidien, pour tous",
      sharedLine: "TDAH, trouble bipolaire et psychose partagent une même routine simple.",
      mood: {
        title: "Comment allez-vous aujourd'hui ?",
        prompt: "Touchez le visage qui vous correspond. Il n'y a pas de mauvaise réponse.",
        levels: ["Bien plus bas", "Plus bas", "Habituel", "Plus haut", "Bien plus haut"],
        messages: [
          "Bien plus bas que d'habitude. C'est noté, et vous n'êtes pas seul(e) face à cela.",
          "Un peu plus bas que d'habitude. Un petit pas suffit aujourd'hui.",
          "Comme d'habitude. Cela compte aussi.",
          "Un peu plus haut que d'habitude. Observez votre sommeil ce soir.",
          "Bien plus haut que d'habitude. Le sommeil passe en premier ce soir.",
        ],
        saved: "Enregistré pour aujourd'hui",
      },
      cards: [
        {
          tag: "TDAH · Trouble bipolaire · Psychose",
          title: "Spark, votre organisateur du quotidien",
          line: "Spark est l'assistant IA de Lumina : il vous aide à structurer votre journée et à gérer vos tâches, et ralentit le rythme quand votre sommeil ou votre énergie appellent au repos.",
          points: ["Planifier et prioriser votre journée", "Transformer les grandes tâches en petites étapes faisables", "Des rappels doux, jamais de pression", "Des journées plus légères quand votre énergie est basse"],
        },
        {
          tag: "Trouble bipolaire · Psychose",
          title: "Psychoéducation et autogestion",
          line: "Une bibliothèque de courtes lectures tirées de sources de l'OMS, du NIMH, du NICE et du NHS, pour comprendre votre trouble, pratiquer des stratégies d'adaptation et reconnaître vos propres déclencheurs.",
          points: ["Une psychoéducation en langage clair", "Des stratégies d'adaptation à pratiquer", "Repérer vos déclencheurs et signes précoces", "Des lectures choisies d'après vos points quotidiens"],
        },
      ],
      demo: {
        spark: {
          heading: "Aujourd'hui avec Spark",
          tasks: ["Répondre à la clinique", "Préparer la réunion de demain", "Marcher 10 minutes"],
          steps: ["Ouvrir vos notes", "Choisir trois points", "Vous les envoyer"],
          reminder: "Rappel · 16 h 00 · Préparer la réunion de demain",
          tip: "Astuce : commencez par la plus petite étape. Cinq minutes suffisent.",
        },
        library: {
          heading: "Bibliothèque",
          items: [
            ["Comprendre vos déclencheurs", "5 min de lecture"],
            ["Un exercice d'ancrage", "Stratégie d'adaptation"],
            ["Sommeil et humeur", "Psychoéducation"],
          ],
          breathe: "Respirer",
        },
      },
    },
    preview: {
      caption: "Illustration — contenu d'exemple",
      signals: ["Humeur", "Énergie", "Concentration", "Stress", "Sommeil"],
      today: "Aujourd'hui",
      saved: "Enregistré",
      greeting: "Bonsoir",
      views: {
        checkin: { title: "Point du jour" },
        journal: {
          title: "Journal intelligent",
          entry: "Mal dormi encore, mais la marche du matin m'a aidé. Le travail pèse toujours.",
          themes: ["Sommeil", "Travail", "Marche"],
          note: "Des thèmes et des émotions, jamais un diagnostic",
        },
        trend: { title: "30 derniers jours", baseline: "Votre plage habituelle", today: "Aujourd'hui", verdict: "Dans votre plage habituelle", consistency: "Régularité" },
        report: { title: "Rapport mensuel", sections: ["Tendances", "Éléments", "Limites des données"], share: "Partager avec mon clinicien", consent: "Uniquement avec votre consentement" },
      },
      bento: { goals: "objectifs du jour", week: "Cette semaine" },
      home: {
        wellbeing: "Bien-être du jour",
        wellbeingLine: "Votre état, en un coup d'œil",
        levels: ["Plus bas", "Habituel", "Plus haut"],
        signalsTitle: "Signaux récents",
        signals: ["Votre sommeil s'est amélioré cette semaine", "Humeur stable depuis sept jours", "Concentration plus élevée le matin"],
        planTitle: "Programme du jour",
        plan: ["Exercice de respiration", "Lumière du matin", "Noter vos pensées dans le journal"],
        nextTitle: "Dans votre plage habituelle",
        nextLine: "Rien à faire aujourd'hui.",
      },
    },
  },
  psy: {
    seo: {
      title: "Logiciel pour cliniciens : TDAH, bipolaire et psychose",
      description:
        "Espace clinique pour professionnels de santé habilités aux Émirats arabes unis et en Tunisie : seul ce que chaque patient partage, et des alertes de sécurité avec leurs preuves.",
    },
    hero: {
      eyebrow: "Espace clinique · Soins fondés sur le consentement",
      titleA: "Voyez ce qui a changé depuis la dernière consultation,",
      titleB: "uniquement ce que votre patient a choisi de partager.",
      body: "Un espace web pour les professionnels de santé habilités aux Émirats arabes unis et en Tunisie. Les patients vous choisissent ; vous ne voyez que ce que chacun partage, ainsi que des alertes de sécurité avec leurs preuves. L'équipe SynQ examine chaque candidature, et la décision vous revient toujours.",
      primary: "Se connecter à l'Espace clinique",
      secondary: "Voir comment ça marche",
    },
    stats: [
      ["3", "parcours de soins"],
      ["30", "jours dans chaque résumé"],
      ["1", "résumé par patient et par mois"],
    ],
    role: {
      eyebrow: "Ce que contient l'Espace clinique",
      titleA: "Ce que vous voyez,",
      titleB: "pour chaque patient.",
      items: [
        ["Demandes de patients", "Les patients choisissent leur clinicien ; vous choisissez votre file active. Rien n'est partagé avant votre acceptation.", "Demandes"],
        ["Alertes cliniques", "Un signal hors de la plage habituelle d'une personne vous parvient, avec les preuves qui le sous-tendent.", "Alertes"],
        ["Profils des patients", "Plage habituelle, tendances et conclusions de l'orientation de Mira, dans un seul dossier.", "Patients"],
        ["Séances et suppléance", "Planifiez, préparez et assurez le suivi, et voyez qui vous remplace pendant vos absences.", "Séances"],
        ["Rapports mensuels", "Lisez ce que le patient a partagé, puis relisez-le et annotez-le.", "Rapports"],
        ["Notes structurées", "Vos notes cliniques, rangées à côté des thèmes de journal que le patient a choisi de partager.", "Notes"],
      ],
    },
    flow: {
      eyebrow: "Une journée dans l'Espace clinique",
      titleA: "D'une nouvelle demande à",
      titleB: "une note au dossier.",
      stepLabel: "Étape",
      steps: [
        ["Acceptez une demande", "Un patient demande à partager avec vous. Vous décidez qui rejoint votre file active."],
        ["Voyez ce qui a changé", "Les alertes et les séances du jour d'abord, pour que rien n'attende sans être vu."],
        ["Lisez le tableau", "Plage habituelle, tendances et signaux d'un patient, comparés à sa propre plage."],
        ["Relisez et annotez", "Un rapport mensuel, lu et annoté. La décision vous revient."],
      ],
    },
    trust: {
      eyebrow: "Des limites claires",
      titleA: "Un appui pour votre jugement,",
      titleB: "jamais un substitut.",
      doesTitle: "L'Espace clinique fait",
      does: ["N'affiche que ce que les patients partagent", "Signale des alertes avec leurs preuves", "Compare chaque patient à sa propre plage habituelle", "Conserve vos notes et annotations"],
      doesNotTitle: "L'Espace clinique ne fait jamais",
      doesNot: ["De diagnostic", "De prescription ni de conseil thérapeutique", "De substitution au jugement d'un clinicien", "De partage de données sans consentement"],
      note: "L'Espace clinique est une interface d'aide clinique, pas un service d'urgence. En cas de danger immédiat, contactez les services d'urgence locaux.",
    },
    handoff: { eyebrow: "Ce qu'utilisent vos patients", title: "Découvrez Lumina.", body: "Le point quotidien et le journal que tiennent vos patients, et qu'ils ne partagent avec vous que s'ils le souhaitent.", cta: "Découvrir Lumina" },
    cta: {
      eyebrow: "Pour les professionnels de santé habilités",
      titleA: "Déposez votre candidature",
      titleB: "en tant que clinicien.",
      body: "Pour les professionnels de santé habilités aux Émirats arabes unis et en Tunisie. Envoyez votre candidature : l'équipe SynQ l'examine et vous répond par e-mail.",
      primary: "Se connecter à l'Espace clinique",
      benefits: ["Partage fondé sur le consentement", "Alertes avec preuves", "Rapports mensuels"],
    },
    preview: {
      caption: "Écrans illustratifs de l'application clinicien, avec du contenu d'exemple. Aucun patient réel.",
      shared: "Partagé par le patient",
      greeting: "Aujourd'hui",
      summary: "1 alerte prioritaire et 3 séances",
      clinician: [DEMO_CLINICIAN.fullName.en, "Psychiatre"],
      search: "Rechercher patients, séances…",
      nav: [
        ["Espace de travail", ["Vue d'ensemble", "Demandes", "Alertes", "Patients", "Séances"]],
        ["Dossiers cliniques", ["Évaluations", "Rapports mensuels", "Notes"]],
        ["Cabinet", ["Suppléance", "Notifications"]],
      ],
      settings: "Paramètres",
      triage: ["3 alertes en attente de tri", "Ouvrir la file de tri"],
      actions: ["Tri", "Planifier"],
      period: "30 j",
      kpis: [
        ["Alertes ouvertes", "3", "2 nouvelles vs 30 j préc."],
        ["Patients actifs", "12", "9 engagés vs 30 j préc."],
        ["Séances réalisées", "38", "vs 30 j préc."],
        ["Revues en attente", "4", "2 évaluations · 2 rapports mensuels"],
      ],
      activity: { title: "Activité clinique", description: "30 derniers jours", tabs: ["Séances", "Alertes", "Activité des patients"], legend: ["Réalisées", "Planifiées", "Annulées"] },
      risk: { title: "File active par statut", description: "12 patients dans votre suivi", labels: ["Prioritaire", "À suivre", "Stable"], worsened: "1 patient s'est dégradé depuis la semaine dernière" },
      attention: {
        title: "À votre attention",
        description: "Alertes, rapports prioritaires et revues en attente",
        items: [
          ["Sommeil 2 h sous l'habituel, 5 nuits de suite", `${DEMO_PATIENT.shortName.en} · il y a 2 heures`, "Élevée"],
          ["Aucun point quotidien depuis 7 jours", "Omar R. · il y a 5 heures", "Modérée"],
          ["Rapport mensuel prioritaire", "Lina B. · il y a 1 jour", "Prioritaire"],
          ["Évaluation en attente de revue", "Orientation Mira · il y a 1 jour", "Revue"],
        ],
      },
      agenda: {
        title: "Agenda",
        description: "Prochaines séances",
        today: "Aujourd'hui",
        items: [
          ["09:30", DEMO_PATIENT.shortName.en, "suivi · 45 min"],
          ["11:00", "Adam T.", "première consultation · 60 min"],
          ["14:15", "Omar R.", "suivi · 30 min"],
        ],
      },
      patients: {
        title: "Patients prioritaires",
        description: "Classés par statut et alertes ouvertes",
        all: "Tous",
        columns: ["Patient", "Statut", "Observation partagée", "Alertes ouvertes", "Dernière activité"],
        rows: [
          [DEMO_PATIENT.shortName.en, DEMO_PATIENT.code, "il y a 2 heures", "Sommeil 2 h sous l'habituel, 5 nuits de suite"],
          ["Omar R.", "OR-007", "il y a 5 heures", "Aucun point quotidien depuis 7 jours"],
          ["Lina B.", "LB-021", "il y a 1 jour", "Humeur plus basse que d'habitude, 3 jours"],
          ["Yara M.", "YM-011", "il y a 2 jours", "Dans la plage habituelle"],
        ],
      },
      requests: {
        title: "Demandes",
        description: "Patients qui vous sont proposés",
        waiting: "2 demandes de patients en attente de votre réponse",
        note: "Acceptez ou refusez pour démarrer le suivi. Rien n'est partagé avant.",
        items: [
          ["Adam T.", "AT-003", "Adressé après un premier dépistage", "En attente depuis 1 jour"],
          ["Nour S.", "NS-030", "Orientation Mira terminée", "En attente depuis 3 heures"],
        ],
        primary: "Proposé comme clinicien principal",
        accept: "Accepter",
        decline: "Refuser",
        accepted: "Ajouté à vos patients",
      },
      patient: {
        back: "Patients",
        name: DEMO_PATIENT.shortName.en,
        code: DEMO_PATIENT.code,
        chips: ["Clinicien principal"],
        statusTitle: "Statut clinique",
        facts: [
          ["Statut", "Prioritaire"],
          ["Partagé avec vous", "Humeur, sommeil"],
          ["Suivi depuis", "8 semaines"],
          ["Langue", "EN"],
        ],
        tabs: ["Vue d'ensemble", "Courbe de vie", "Évaluations", "Notes"],
        chartTitle: "Humeur par rapport à la plage habituelle",
        baseline: "Plage habituelle",
        verdict: "Dans la plage ce mois-ci, une baisse en semaine 3",
        signals: ["Sommeil", "Concentration", "Énergie"],
        alertsTitle: "Alertes ouvertes",
        alert: "Sommeil 2 h sous l'habituel, 5 nuits de suite",
        notShared: "Non partagé par le patient : les notes du journal. Les thèmes du journal n'apparaissent que si le patient active le partage. Les alertes de sécurité vous parviennent toujours.",
      },
      report: {
        title: "Rapports mensuels",
        description: "Lire, annoter et accuser réception",
        patient: DEMO_PATIENT.shortName.en,
        headline: "Résumé mensuel",
        period: "Ce mois-ci",
        sections: ["Tendance", "Thèmes du journal", "Objectifs"],
        annotate: "Votre annotation",
        annotation: "Aborder la routine de sommeil à la prochaine séance.",
        acknowledge: "Accuser réception",
        acknowledged: "Réception confirmée",
      },
    },
    requestAccess: "Demander l'accès",
  },
};

export const agentPagesCopy: Record<SiteLang, AgentPagesCopy> = { en, ar, fr };
