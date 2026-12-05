import type { SiteLang } from "@/lib/i18n/config";

/**
 * Copy for the home page's "What SynQ is" section: one statement, then short films for each audience.
 * How professionals are involved lives in `healthcare.ts`; the detail lives on /mira, /lumina, /tracks, /privacy and /support.
 * `ar` is typed against the same shape as `en`, so a missing key fails the build.
 */

type FilmCopy = { title: string; line: string };

export type HomeStoryCopy = {
  what: {
    rail: string;
    eyebrow: string;
    titleA: string;
    titleB: string;
    statement: string;
    /** The few words of the statement that carry it, highlighted in gold. */
    highlight: readonly string[];
    /** Three figures under the statement: [number, what it counts]. */
    facts: readonly (readonly [value: string, label: string])[];
    /** Accessible name of the film switcher. */
    filmsLabel: string;
    /** One chapter per film, in the order of `FILMS` in WhatSection: patient, parent, clinician. */
    films: readonly [patient: FilmCopy, parent: FilmCopy, clinician: FilmCopy];
  };
};

const en: HomeStoryCopy = {
  what: {
    rail: "What it is",
    eyebrow: "What SynQ is",
    titleA: "One platform,",
    titleB: "between you and your care.",
    statement:
      "SynQ is a mental health support platform for ADHD, bipolar disorder and psychosis. Mira orients you, Lumina records your days between consultations, and a licensed clinician follows your care through what you choose to share.",
    highlight: ["mental", "health", "support", "platform", "Mira", "Lumina", "licensed", "clinician", "choose"],
    facts: [
      ["3", "dedicated care paths"],
      ["2", "AI assistants, Mira and Lumina"],
      ["1", "licensed clinician in charge"],
    ],
    filmsLabel: "SynQ films",
    films: [
      { title: "For patients", line: "A first conversation with Mira, then a daily space with Lumina." },
      { title: "For parents", line: "Practical support at home, built around your child." },
      { title: "For clinicians", line: "Reports to review, and every decision stays yours." },
    ],
  },
};

const ar: HomeStoryCopy = {
  what: {
    rail: "ما هي",
    eyebrow: "ما هي SynQ",
    titleA: "منصة واحدة،",
    titleB: "بينك وبين رعايتك.",
    statement:
      "SynQ منصة لدعم الصحة النفسية في اضطراب فرط الحركة وتشتت الانتباه والاضطراب ثنائي القطب والذهان. ميرا ترشدك، ولومينا تسجّل أيامك بين الاستشارات، ومختص مرخَّص يتابع رعايتك من خلال ما تختار مشاركته.",
    highlight: ["لدعم", "الصحة", "النفسية", "ميرا", "ولومينا", "مختص", "مرخَّص", "تختار"],
    facts: [
      ["3", "مسارات رعاية متخصصة"],
      ["2", "مساعدان بالذكاء الاصطناعي، ميرا ولومينا"],
      ["1", "مختص مرخَّص صاحب القرار"],
    ],
    filmsLabel: "أفلام SynQ",
    films: [
      { title: "للمرضى", line: "محادثة أولى مع ميرا، ثم مساحة يومية مع لومينا." },
      { title: "للأهل", line: "دعم عملي في البيت، مبني حول طفلك." },
      { title: "للمختصين", line: "تقارير تراجعها، وكل قرار يبقى لك." },
    ],
  },
};

const fr: HomeStoryCopy = {
  what: {
    rail: "Présentation",
    eyebrow: "Ce qu'est SynQ",
    titleA: "Une seule plateforme,",
    titleB: "entre vous et vos soins.",
    statement:
      "SynQ est une plateforme de soutien en santé mentale pour le TDAH, le trouble bipolaire et la psychose. Mira vous oriente, Lumina consigne vos journées entre les consultations, et un professionnel de santé habilité suit vos soins à partir de ce que vous choisissez de partager.",
    highlight: ["santé", "mentale", "soutien", "plateforme", "Mira", "Lumina", "habilité", "choisissez"],
    facts: [
      ["3", "parcours de soins dédiés"],
      ["2", "assistants IA, Mira et Lumina"],
      ["1", "professionnel de santé habilité aux commandes"],
    ],
    filmsLabel: "Films SynQ",
    films: [
      { title: "Pour les patients", line: "Une première conversation avec Mira, puis un espace quotidien avec Lumina." },
      { title: "Pour les parents", line: "Un soutien concret à la maison, pensé autour de votre enfant." },
      { title: "Pour les cliniciens", line: "Des rapports à examiner, et chaque décision reste la vôtre." },
    ],
  },
};

export const homeStoryCopy: Record<SiteLang, HomeStoryCopy> = { en, ar, fr };
