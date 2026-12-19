import type { SiteLang } from "@/lib/i18n/config";

/**
 * Copy for the home page's team section. Names stay in Latin script in both languages (proper nouns, as written by
 * the people themselves). `ar` is typed against the same shape as `en`.
 */

type Member = { name: string; role: string; linkedin: string };

export type TeamCopy = {
  /** Short label for the section rail. */
  rail: string;
  eyebrow: string;
  titleA: string;
  titleB: string;
  /** In the order of `PHOTOS` in TeamSection: Roua, Chedi. */
  members: readonly [Member, Member];
  /** Accessible name of the LinkedIn link; `{name}` is replaced. */
  linkedinLabel: string;
};

export const ROUA_LINKEDIN = "https://www.linkedin.com/in/roua-bellasoued-543780237/";
export const CHEDI_LINKEDIN = "https://www.linkedin.com/in/chedi-ouerghi-21860a24a/";

const en: TeamCopy = {
  rail: "Team",
  eyebrow: "The people behind SynQ",
  titleA: "A small team,",
  titleB: "close to the care.",
  members: [
    { name: "Roua Bellasoued", role: "CEO and co-founder", linkedin: ROUA_LINKEDIN },
    { name: "Chedi Ouerghi", role: "CTO and co-founder", linkedin: CHEDI_LINKEDIN },
  ],
  linkedinLabel: "{name} on LinkedIn",
};

const ar: TeamCopy = {
  rail: "الفريق",
  eyebrow: "من يقف خلف SynQ",
  titleA: "فريق صغير،",
  titleB: "قريب من الرعاية.",
  members: [
    { name: "Roua Bellasoued", role: "الرئيسة التنفيذية وشريكة مؤسسة", linkedin: ROUA_LINKEDIN },
    { name: "Chedi Ouerghi", role: "المدير التقني وشريك مؤسس", linkedin: CHEDI_LINKEDIN },
  ],
  linkedinLabel: "{name} على LinkedIn",
};

const fr: TeamCopy = {
  rail: "Équipe",
  eyebrow: "Les personnes derrière SynQ",
  titleA: "Une petite équipe,",
  titleB: "proche du soin.",
  members: [
    { name: "Roua Bellasoued", role: "CEO et cofondatrice", linkedin: ROUA_LINKEDIN },
    { name: "Chedi Ouerghi", role: "CTO et cofondateur", linkedin: CHEDI_LINKEDIN },
  ],
  linkedinLabel: "{name} sur LinkedIn",
};

export const teamCopy: Record<SiteLang, TeamCopy> = { en, ar, fr };
