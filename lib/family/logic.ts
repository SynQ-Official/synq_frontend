import { ApiError } from "@/lib/api/errors";
import { familyCopy } from "./copy";
import type { CheckinInput, Localized, MethodApplied, MethodLog, ObsField, Permissions, Report, RoomSceneConfig, Source, StrainBand, WellbeingDay } from "./api";

export type FamilyTab = "overview" | "checkin" | "journal" | "progress" | "resources" | "room" | "safety";

/** Tabs follow what the clinician granted. Hiding is for clarity only: the API refuses anything not granted anyway. */
export function visibleTabs(p: Permissions): FamilyTab[] {
  const tabs: FamilyTab[] = ["overview"];
  if (p.canCheckin) tabs.push("checkin");
  if (p.canJournal) tabs.push("journal");
  if (p.canViewReports) tabs.push("progress");
  if (p.canViewResources) tabs.push("resources", "room"); // the API gates the room planner with the same permission
  if (p.canUseSafetyPlan) tabs.push("safety");
  return tabs;
}

export type FieldAnswer = { value: number | null; source: Exclude<Source, "UNKNOWN"> };
export type CheckinForm = Record<ObsField, FieldAnswer> & { difficulties: string[]; behaviors: string[] };

export const emptyCheckinForm = (): CheckinForm => ({
  mood: { value: null, source: "OBSERVED" }, energy: { value: null, source: "OBSERVED" }, focus: { value: null, source: "OBSERVED" },
  sleepHours: { value: null, source: "OBSERVED" }, sleepQuality: { value: null, source: "OBSERVED" }, transitions: { value: null, source: "OBSERVED" },
  difficulties: [], behaviors: [],
});

const FIELDS: ObsField[] = ["mood", "energy", "focus", "sleepHours", "sleepQuality", "transitions"];

/** "I don't know" is sent as null with no source (the server stores UNKNOWN); a known value carries who it comes from. */
export function toCheckinInput(form: CheckinForm): CheckinInput {
  const input: CheckinInput = { difficulties: form.difficulties, behaviors: form.behaviors, sources: {} };
  for (const field of FIELDS) {
    const { value, source } = form[field];
    input[field] = value;
    if (value !== null) input.sources![field] = source;
  }
  return input;
}

export const isEmptyCheckin = (form: CheckinForm) => FIELDS.every((f) => form[f].value === null) && !form.difficulties.length && !form.behaviors.length;

/** A saved observation back into the form (an UNKNOWN field stays "I don't know"). */
export function fromObservation(o: Partial<Record<ObsField, number | null>> & { sources?: Partial<Record<ObsField, Source>>; difficulties?: string[]; behaviors?: string[] }): CheckinForm {
  const form = emptyCheckinForm();
  for (const field of FIELDS) {
    const value = o[field] ?? null;
    const source = o.sources?.[field];
    form[field] = { value, source: source === "REPORTED_BY_CHILD" ? "REPORTED_BY_CHILD" : "OBSERVED" };
  }
  form.difficulties = o.difficulties ?? [];
  form.behaviors = o.behaviors ?? [];
  return form;
}

export type FamilyErrorKind = "not-active" | "denied" | "not-found" | "stale" | "clinician" | "consent" | "adult" | "legal" | "exists" | "invalid" | "network" | "unverified" | "other";

export function errorKind(error: unknown): FamilyErrorKind {
  if (!(error instanceof ApiError)) return "other";
  const code = error.code ?? "";
  if (error.status === 0) return "network";
  if (code === "FAMILY_ACCESS_NOT_ACTIVE") return "not-active";
  if (code === "FAMILY_PERMISSION_DENIED") return "denied";
  if (code === "FAMILY_LINK_STALE") return "stale";
  if (code === "CLINICIAN_NOT_FOUND") return "clinician";
  if (code === "CONSENT_REQUIRED") return "consent";
  if (code === "CHILD_IS_ADULT") return "adult";
  if (code === "LEGAL_REPRESENTATIVE_REQUIRED") return "legal";
  if (code === "EMAIL_NOT_VERIFIED") return "unverified";
  if (error.status === 404) return "not-found";
  if (error.status === 409) return "exists";
  if (error.status === 401 || error.status === 400) return "invalid";
  return "other";
}

// ---------- Parent wellbeing, journal and support (the parent's own space)
export const NOTE_MAX = 4000;

/** Trimmed note text, or null when empty or over the limit (the API enforces the same limit). */
export function cleanNote(text: string): string | null {
  const trimmed = text.trim();
  return trimmed && trimmed.length <= NOTE_MAX ? trimmed : null;
}

/** Local calendar day as YYYY-MM-DD (the parent's day, not UTC). */
export function localDate(d = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export const todayEntry = (days: WellbeingDay[], today = localDate()): WellbeingDay | null => days.find((d) => d.date.slice(0, 10) === today) ?? null;

/** Neutral copy keys for the strain band: never a diagnosis word. */
export type StrainCopy = "unknown" | "steady" | "watch" | "heavy" | "veryHeavy";
const STRAIN: Record<StrainBand, StrainCopy> = { UNKNOWN: "unknown", OK: "steady", WATCH: "watch", FATIGUED: "heavy", EXHAUSTED: "veryHeavy" };
export const strainKey = (band?: StrainBand | null): StrainCopy => (band ? STRAIN[band] : "unknown");

export const pickLocalized = (text: Localized, lang: "en" | "ar") => text[lang] || text.en;
/** Only https links are opened from suggestions. */
export const isHttpsUrl = (url: string | null): url is string => !!url && url.startsWith("https://");

/** What the parent logged for a method on a day, or null when nothing was logged. */
export function methodToday(logs: MethodLog[], resourceId: string, date = localDate()): MethodApplied | null {
  return logs.find((l) => l.resourceId === resourceId && l.date.slice(0, 10) === date)?.applied ?? null;
}

export type ProtocolGroup = "ADHD" | "BIPOLAR" | "PSYCHOSIS" | "GENERAL";
const PROTOCOL_ORDER: ProtocolGroup[] = ["ADHD", "BIPOLAR", "PSYCHOSIS", "GENERAL"];

/** Items grouped by clinical protocol, in a fixed order; items without a condition are GENERAL. Empty groups are dropped. */
export function groupByProtocol<T extends { condition: "ADHD" | "BIPOLAR" | "PSYCHOSIS" | null }>(items: T[]): { protocol: ProtocolGroup; items: T[] }[] {
  return PROTOCOL_ORDER.flatMap((protocol) => {
    const group = items.filter((item) => (item.condition ?? "GENERAL") === protocol);
    return group.length ? [{ protocol, items: group }] : [];
  });
}

/** The lighting and wall/floor colours the room suggestion asks for (day or evening). */
export function sceneAppearance(scene: RoomSceneConfig, evening: boolean) {
  const env = scene.environment;
  return { wallColor: env.wallColor, floorColor: env.floorColor, light: evening ? env.lightingNight : env.lightingDay };
}

/** Guided breathing, 4-4-4 (inhale, hold, exhale), looping every 12 seconds. `remaining` counts down the current phase. */
export function breathPhase(elapsedSeconds: number): { phase: "inhale" | "hold" | "exhale"; remaining: number } {
  const PHASES = ["inhale", "hold", "exhale"] as const;
  const s = Math.max(0, Math.floor(elapsedSeconds));
  return { phase: PHASES[Math.floor(s / 4) % 3], remaining: 4 - (s % 4) };
}

export type Adherence = Record<string, { done: number; partly: number; notToday: number }>;

/**
 * The clinical follow-up in plain numbers. Deliberately has no journal text, no parent note and no journal themes:
 * only counts. Adherence is summed across every method.
 */
export function buildClinicalSummary(report: Report, methodsMeta: { adherence: Adherence }) {
  const { summary } = report;
  const methods = Object.values(methodsMeta.adherence).reduce(
    (total, m) => ({ done: total.done + m.done, partly: total.partly + m.partly, notToday: total.notToday + m.notToday }),
    { done: 0, partly: 0, notToday: 0 },
  );
  return {
    from: report.from,
    to: report.to,
    generatedAt: report.generatedAt,
    disclaimer: report.disclaimer,
    daysObserved: summary.daysObserved,
    sleep: { range: summary.sleepRange, hours: summary.averages.sleepHours ?? null, quality: summary.averages.sleepQuality ?? null },
    difficulties: summary.difficulties,
    behaviors: summary.behaviors,
    methods,
    flaggedForReview: summary.journal.flaggedForReview,
  };
}

// ---------- Emoji reads of the scales (the number stays the source of truth; the emoji is a visual aid)
export const SCALE_EMOJI: Record<"mood" | "energy" | "focus" | "sleepQuality" | "transitions", [string, string, string, string, string]> = {
  mood: ["😢", "😕", "😐", "🙂", "😄"],
  energy: ["🪫", "😴", "😐", "🙂", "⚡"],
  focus: ["😵‍💫", "🌀", "😐", "🙂", "🎯"],
  sleepQuality: ["😫", "😪", "😐", "🙂", "😌"],
  transitions: ["😣", "😟", "😐", "🙂", "🌈"],
};

/** The emoji for a 1..5 child answer, or "" when unset, out of range, or the field has no emoji set. */
export function scaleEmoji(field: ObsField, value: number | null): string {
  const set = (SCALE_EMOJI as Partial<Record<ObsField, readonly string[]>>)[field];
  if (!set || value === null || !(value >= 1 && value <= 5)) return "";
  return set[Math.round(value) - 1] ?? "";
}

/** Parent strain on 0..10 (higher is worse): 0-2 calm, 3-4 fine, 5-6 neutral, 7-8 heavy, 9-10 very heavy. */
export function strainEmoji(n: number | null): string {
  if (n === null || !(n >= 0 && n <= 10)) return "";
  if (n <= 2) return "😌";
  if (n <= 4) return "🙂";
  if (n <= 6) return "😐";
  if (n <= 8) return "😣";
  return "😫";
}

const BAND_EMOJI: Record<StrainBand, string> = { OK: "😌", WATCH: "😐", FATIGUED: "😣", EXHAUSTED: "😫", UNKNOWN: "🌱" };
export const bandEmoji = (band?: StrainBand | null): string => (band ? BAND_EMOJI[band] : "🌱");

/** Day heading for a journal entry: "Today", "Yesterday", or the long local date. `today` is the parent's local day. */
export function dayLabel(iso: string, lang: "en" | "ar", today = localDate()): string {
  const day = iso.length === 10 ? iso : localDate(new Date(iso));
  if (day === today) return familyCopy[lang].journal.today;
  const yesterday = new Date(`${today}T12:00:00`);
  yesterday.setDate(yesterday.getDate() - 1);
  if (day === localDate(yesterday)) return familyCopy[lang].journal.yesterday;
  return new Date(`${day}T12:00:00`).toLocaleDateString(lang === "ar" ? "ar" : "en", { day: "numeric", month: "long", year: "numeric" });
}

/** Consecutive entries (newest first, as the server sends them) grouped under one day heading each. */
export function groupByDay<T extends { createdAt: string }>(items: T[]): { day: string; items: T[] }[] {
  return items.reduce<{ day: string; items: T[] }[]>((groups, item) => {
    const day = localDate(new Date(item.createdAt));
    const last = groups[groups.length - 1];
    if (last && last.day === day) last.items.push(item);
    else groups.push({ day, items: [item] });
    return groups;
  }, []);
}
