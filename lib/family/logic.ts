import { ApiError } from "@/lib/api/errors";
import { familyCopy } from "./copy";
import type { CheckinInput, FamilyStatus, Localized, MethodApplied, MethodLog, ObsField, Overview, Permissions, RoomSceneConfig, Source, StrainBand, WellbeingDay } from "./api";

export type FamilyTab = "today" | "space" | "progress" | "crisis";
/** The parts of "Today" that open one at a time. */
export type TodaySection = "evening" | "checkin" | "journal";

/** Only an ACTIVE link has a clinician following the child: the clinical views (coverage, sounds, sharing) are theirs. */
export const clinicianFollows = (status: FamilyStatus) => status === "ACTIVE";
/** An open space: followed by a clinician (ACTIVE), or begun without one (`autonomous`, whatever the request status since). */
export const hasOpenSpace = (link: { status: FamilyStatus; autonomous: boolean }) => link.status === "ACTIVE" || link.autonomous;
/** The SOS alert is offered only when the kit can alert and no crisis said nobody was notified. */
export const alertAllowed = (kit: { canAlert: boolean } | undefined, noClinician: boolean) => kit?.canAlert === true && !noClinician;
/** alert: offered; refused: nobody is notified (the kit or a crisis says so); unavailable: no kit cached yet, so say so. */
export const alertState = (kit: { canAlert: boolean } | undefined, noClinician: boolean): "alert" | "refused" | "unavailable" =>
  noClinician ? "refused" : kit === undefined ? "unavailable" : kit.canAlert ? "alert" : "refused";
/** Connecting a clinician is offered only from the autonomous status: a request already sent has its own card. */
export const connectOffered = (status: FamilyStatus) => status === "AUTONOMOUS";
/** The grant the clinician set: a request sent from autonomy keeps the autonomous `permissions`, so its grant comes from `grantedPermissions`. */
export const grantedOf = (link: { permissions: Permissions | null; grantedPermissions?: Permissions | null }) => link.grantedPermissions ?? link.permissions;
/** Orientation is shown only when the API says it is available (it answers 404 with available: false while off). */
export const orientationOffered = (res: { available?: boolean } | null | undefined) => res?.available === true;

/** Tabs follow what the clinician granted. Hiding is for clarity only: the API refuses anything not granted anyway. */
export function visibleTabs(p: Permissions): FamilyTab[] {
  const tabs: FamilyTab[] = ["today"];
  if (p.canViewResources) tabs.push("space"); // the API gates the room planner with the same permission
  if (p.canViewReports) tabs.push("progress");
  if (p.canUseSafetyPlan) tabs.push("crisis");
  return tabs;
}

export type GestureKey = "observe" | "safety" | "note";
export interface Gesture { key: GestureKey; done: boolean; tab: FamilyTab }
const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

/** What looks after the child right now, read from server state only, and only for what the clinician granted. */
export function protectionGestures(o: Overview, now = Date.now()): Gesture[] {
  const p = o.access.permissions;
  const gestures: Gesture[] = [];
  if (p.canCheckin) gestures.push({ key: "observe", done: o.todayRecorded, tab: "today" });
  if (p.canUseSafetyPlan) gestures.push({ key: "safety", done: !o.attention.some((a) => a.code === "SAFETY_PLAN_NO_EMERGENCY_NUMBER"), tab: "crisis" });
  if (p.canJournal) gestures.push({ key: "note", done: o.recentNotes.some((n) => now - Date.parse(n.createdAt) < WEEK_MS), tab: "today" });
  return gestures;
}

/** The period of a report: `days` local days ending on `today`. */
export function reportRange(days: number, today: string): { from: string; to: string } {
  const start = new Date(`${today}T12:00:00Z`);
  start.setUTCDate(start.getUTCDate() - (days - 1));
  return { from: start.toISOString().slice(0, 10), to: today };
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

export type FamilyErrorKind = "not-active" | "denied" | "not-found" | "stale" | "clinician" | "consent" | "adult" | "legal" | "exists" | "invalid" | "network" | "unverified" | "no-clinician" | "other";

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
  if (code === "NO_CLINICIAN") return "no-clinician";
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

// ---------- Face levels (1 = lowest, 5 = best) drawn by <Face>; the number stays the source of truth
/** Parent strain on 0..10 (higher is worse) mapped to a 1..5 face where 5 is calmest. */
export function strainLevel(n: number | null): 1 | 2 | 3 | 4 | 5 | null {
  if (n === null || !(n >= 0 && n <= 10)) return null;
  if (n <= 2) return 5;
  if (n <= 4) return 4;
  if (n <= 6) return 3;
  if (n <= 8) return 2;
  return 1;
}

/** Strain band mapped to a 1..5 face; UNKNOWN or missing band gives null. */
export function bandLevel(band?: StrainBand | null): 1 | 2 | 3 | 4 | 5 | null {
  switch (band) {
    case "OK": return 5;
    case "WATCH": return 3;
    case "FATIGUED": return 2;
    case "EXHAUSTED": return 1;
    default: return null;
  }
}

/** The last 7 local days, oldest first, ending today; each with the mood recorded that day (or null). */
export function weekMoods(observations: { date: string; mood: number | null }[], today = localDate()): { date: string; mood: number | null; recorded: boolean }[] {
  const { from } = reportRange(7, today);
  const start = new Date(`${from}T12:00:00Z`);
  return Array.from({ length: 7 }, (_, i) => {
    const day = new Date(start);
    day.setUTCDate(start.getUTCDate() + i);
    const date = day.toISOString().slice(0, 10);
    const hits = observations.filter((o) => o.date.slice(0, 10) === date);
    const withMood = hits.find((o) => o.mood !== null);
    return { date, mood: withMood?.mood ?? null, recorded: hits.length > 0 };
  });
}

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
