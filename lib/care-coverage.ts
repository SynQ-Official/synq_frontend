import type { Lang } from "@/lib/i18n/config";
import { formatDay } from "@/lib/patient/format";

/**
 * One absence as the patient and the family APIs return it (synq_backend care-coverage.service). Names are null when
 * the caller may not see them; `relay` is null when nobody covers.
 */
export type CareCoverageAbsence = {
  startsAt: string;
  endsAt: string;
  clinicianName: string | null;
  relay: { name: string | null } | null;
};

export type CareCoverage = { data: CareCoverageAbsence[]; emergencyResources: string[] };

/**
 * What to show, or null: a failed, missing or empty answer, or only absences that already ended, shows nothing at all.
 * `resources` may be empty: the banner then offers the full emergency list instead.
 */
export function coverageView(coverage: CareCoverage | null | undefined, now: Date = new Date()): { absences: CareCoverageAbsence[]; resources: string[] } | null {
  const absences = (Array.isArray(coverage?.data) ? coverage.data : []).filter((a) => Date.parse(a.endsAt) > now.getTime());
  if (absences.length === 0) return null;
  const resources = Array.isArray(coverage?.emergencyResources)
    ? coverage.emergencyResources.filter((line): line is string => typeof line === "string" && line.trim() !== "")
    : [];
  return { absences, resources };
}

const DATE = { day: "numeric", month: "long", year: "numeric" } as const;

export const coverageCopy = {
  en: {
    title: "Care coverage",
    lead: "Your clinician is away for a while. Here is what is in place in the meantime.",
    leadChild: "Your child's clinician is away for a while. Here is what is in place in the meantime.",
    away: (name: string) => `${name} is away`,
    awayYour: "Your clinician is away",
    awayChild: "Your child's clinician is away",
    dates: (from: string, to: string) => `From ${from} to ${to}`,
    noRelay: "No relay clinician is assigned.",
    relayNamed: (name: string) => `${name} is covering.`,
    relayUnnamed: "A relay clinician is covering.",
    emergency: "If you need someone right away",
    emergencyLead: "These lines are there for you whatever the schedule.",
    call: "Call {resource}",
    copy: "Copy",
    copied: "Copied",
  },
  ar: {
    title: "التغطية أثناء الغياب",
    lead: "معالجك غير متاح لفترة. فيما يلي ما هو مُعدّ لهذه الفترة.",
    leadChild: "معالج طفلك غير متاح لفترة. فيما يلي ما هو مُعدّ لهذه الفترة.",
    away: (name: string) => `${name} غير متاح حاليًا`,
    awayYour: "معالجك غير متاح حاليًا",
    awayChild: "معالج طفلك غير متاح حاليًا",
    dates: (from: string, to: string) => `من ${from} إلى ${to}`,
    noRelay: "لم يُعيَّن معالج بديل.",
    relayNamed: (name: string) => `${name} يغطي في هذه الأثناء.`,
    relayUnnamed: "معالج بديل يغطي في هذه الأثناء.",
    emergency: "إذا احتجت إلى من يساعدك الآن",
    emergencyLead: "هذه الخطوط متاحة لك مهما كان الجدول.",
    call: "اتصل بـ {resource}",
    copy: "نسخ",
    copied: "تم النسخ",
  },
} as const;

export type CoverageLine = { who: string; dates: string; relay: string };

/** Whose words: the patient reads "your clinician", a parent reads "your child's clinician". */
export type CoverageSurface = "patient" | "family";

/** One absence written for a reader: who is away, the dates in the viewer's locale and zone, who covers. */
export function coverageLine(absence: CareCoverageAbsence, lang: Lang, surface: CoverageSurface = "patient"): CoverageLine {
  const copy = coverageCopy[lang];
  const from = formatDay(absence.startsAt, lang, DATE);
  const to = formatDay(absence.endsAt, lang, DATE);
  const relay = absence.relay === null ? copy.noRelay : absence.relay.name ? copy.relayNamed(absence.relay.name) : copy.relayUnnamed;
  return {
    who: absence.clinicianName ? copy.away(absence.clinicianName) : surface === "family" ? copy.awayChild : copy.awayYour,
    dates: copy.dates(from, to),
    relay,
  };
}
