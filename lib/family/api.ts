"use client";

import type { CareCoverage } from "@/lib/care-coverage";
import { ApiError } from "@/lib/api/errors";
import type { RoomConfig, RoomItemKey } from "@/lib/parent-pack/types";
import { guardedFamily } from "@/lib/patient/crisis-store";
import type { SupportAnswer } from "@/lib/patient/support";
import { familyRequest } from "./session";

/** Mirrors `synq_backend/src/modules/family` (parent portal). The server is the only judge of status and permissions. */
export type FamilyStatus = "DRAFT" | "PENDING_REVIEW" | "APPROVED" | "ACTIVE" | "REJECTED" | "SUSPENDED" | "REVOKED" | "AUTONOMOUS";
export type Relationship = "MOTHER" | "FATHER" | "LEGAL_GUARDIAN" | "OTHER_CAREGIVER";
export type NextStep = "SUBMIT_REQUEST" | "WAIT_FOR_CLINICIAN" | "REVIEW_AND_ACTIVATE" | "OPEN_DASHBOARD" | "CORRECT_AND_RESUBMIT" | "CONTACT_CLINICIAN" | "NONE";
export type Permission = "canCheckin" | "canJournal" | "canViewReports" | "canUseGuidance" | "canViewResources" | "canUseSafetyPlan" | "childSelfReport" | "viewChildSelfReport" | "showClinician";
export type Permissions = Record<Permission, boolean>;
export type Source = "OBSERVED" | "REPORTED_BY_CHILD" | "UNKNOWN";
export type ObsField = "mood" | "energy" | "focus" | "sleepHours" | "sleepQuality" | "transitions";

export interface ChildLink {
  childId: string;
  firstName: string | null;
  birthDate: string | null;
  age: number | null;
  relationship: Relationship;
  isLegalRepresentative: boolean;
  verificationNote: string | null;
  status: FamilyStatus;
  /** No clinician follows the child: the parent uses SynQ alone (status AUTONOMOUS, or a request that kept it). */
  autonomous: boolean;
  version: number;
  nextStep: NextStep;
  permissions: Permissions | null;
  /** The clinician's grant, when the parent's own `permissions` are the autonomous ones (a request sent from autonomy). */
  grantedPermissions?: Permissions | null;
  clinician: { name: string } | null;
  track: string | null;
  decisionReason: string | null;
  submittedAt: string | null;
  reviewedAt: string | null;
  activatedAt: string | null;
}

export interface Observation {
  id: string;
  date: string;
  mood: number | null; energy: number | null; focus: number | null; sleepHours: number | null; sleepQuality: number | null; transitions: number | null;
  difficulties: string[]; behaviors: string[]; medication: MedicationAnswer | null;
  crisisIntensity?: number | null;
  sources: Partial<Record<ObsField, Source>>;
  respondent: "PARENT";
  updatedAt?: string;
}
export interface ChildSelfCheckin { id: string; date: string; mood: number; energy: number; focus: number | null; sleepHours: number; respondent: "CHILD" }

export interface CrisisStatus { status: "PENDING" | "IN_PROGRESS" | "RESOLVED" | "ESCALATED" | "FALSE_ALERT"; careTeamAlerted: boolean; handledAt: string | null }
export interface FamilyNote {
  id: string;
  createdAt: string;
  author: { role: "PARENT"; perspective: "THIRD_PERSON"; source: "PARENT_REPORTED_OBSERVATION" };
  reported: { title: string | null; content: string };
  analysisStatus: "PENDING" | "COMPLETED" | "FAILED";
  aiReading: { themes: string[]; emotions: string[]; heavy: boolean; safetyLevel: string; notice: string } | null;
  crisis: CrisisStatus | null;
  support?: { level: string; emergencyResources?: string[] } | null;
}

export interface Overview {
  child: { id: string; firstName: string | null; age: number | null; track: string | null };
  access: { status: FamilyStatus; version: number; permissions: Permissions; activatedAt: string | null };
  clinician: { name: string } | null;
  todayRecorded: boolean;
  lastCheckin: Observation | null;
  last7Days: { checkins: number };
  recentNotes: { id: string; title: string | null; createdAt: string; analysisStatus: string }[];
  childLastSelfCheckin: string | null;
  attention: { code: string; data?: Record<string, unknown> }[];
  nextStep: "RECORD_TODAY" | "WRITE_FIRST_NOTE" | null;
}

export interface FamilyContext {
  sources: {
    CLINICIAN_PROVIDED_CONTEXT: { available: boolean; track: string | null; setAt: string | null };
    PARENT_REPORTED_OBSERVATION: { available: boolean; days: number; unknownAnswers: Record<string, number>; recurringDifficulties: { label: string; days: number }[]; journalThemes: string[] };
    CHILD_SELF_REPORT: { available: boolean; shared: boolean; days: number };
  };
  contradictions: { date: string; field: string; parent: number; child: number }[];
  sufficiency: { enough: boolean; reasons: string[] };
  statements: { code: string; source?: string; data?: Record<string, unknown> }[];
  rules: string[];
  escalate: boolean;
  diagnosis: null;
}

export interface Report {
  from: string; to: string; generatedAt: string; disclaimer: string;
  summary: {
    daysObserved: number;
    averages: Record<string, number | null>;
    unknownAnswers: Record<string, number>;
    sleepRange: { min: number; max: number } | null;
    difficulties: { label: string; count: number }[];
    behaviors: { label: string; count: number }[];
    journal: { entries: number; themes: { label: string; count: number }[]; flaggedForReview: number };
  };
  days: Observation[];
}

export interface SafetyContact { name: string; relation?: string; phone: string; role: "trusted" | "professional" | "emergency" }
export interface SafetyPlan { contacts: SafetyContact[]; emergencyNumber: string | null; warningSigns: string[]; communication: string | null; agreedActions: string[]; reviewedWithProfessional: boolean; updatedAt?: string }
export interface ParentProfile { id: string; email: string; firstName: string; lastName: string; phoneNumber: string | null; language: "EN" | "AR"; /** False while the address is unconfirmed. Absent on older answers. */ isEmailVerified?: boolean }
export interface Consent { id: string; purpose: string; version: string; grantedAt: string; withdrawnAt: string | null; childId: string | null; childFirstName: string | null }

export type CheckinInput = Partial<Record<ObsField, number | null>> & { date?: string; difficulties?: string[]; behaviors?: string[]; medication?: MedicationAnswer | null; sources?: Partial<Record<ObsField, Source>> };

// ---------- Parent wellbeing, personal journal, support (the parent's own space, outside any child)
export type StrainBand = "UNKNOWN" | "OK" | "WATCH" | "FATIGUED" | "EXHAUSTED";
export interface StrainView { band: StrainBand; reasons: string[]; date: string }
export type ParentDifficulty = "sleep" | "time" | "work" | "isolation" | "conflict" | "worry" | "health" | "other";
export interface WellbeingDay { id?: string; date: string; fatigue: number; stress: number; load: number; needsRest: boolean; difficulties: ParentDifficulty[] }
export interface WellbeingInput { date?: string; fatigue: number; stress: number; load: number; needsRest?: boolean; difficulties?: ParentDifficulty[] }
export interface ParentNote {
  id: string; content: string; createdAt: string; analysisStatus: "PENDING" | "COMPLETED" | "FAILED";
  reading: { sentiment: string | null; emotions: string[]; notice: "AUTOMATED_READING_NOT_CLINICAL" } | null;
}
export interface UrgentSupport { level: "URGENT"; emergencyResources: string[] }
export type MethodApplied = "DONE" | "PARTLY" | "NOT_TODAY";
export interface MethodLog { resourceId: string; date: string; applied: MethodApplied }
export interface Localized { en: string; ar: string }
export type SupportKind = "action" | "video" | "activity" | "room" | "resource";
export type SupportFormat = "ACTION" | "VIDEO" | "ACTIVITY" | "ROOM" | "DOCUMENT" | "LINK" | "SCRIPT";

// ---------- Evening journal, SOS, clinical report, sounds
export type MedicationAnswer = "AS_PLANNED" | "PARTLY" | "MISSED" | "REFUSED" | "NOT_APPLICABLE";
export interface EveningInput { date: string; sleepQuality: number | null; medication: MedicationAnswer | null; crisisIntensity: number | null; sleepHours?: number; note?: string }
export interface SosKit {
  childId: string; firstName: string | null; emergencyNumber: string | null; emergencyResources: string[];
  plan: SafetyPlan | null; scripts: SupportItem[]; canAlert: boolean; notice: Localized;
  /** Set on the device from the child's link (no clinician follows the child): the SOS copy then names SynQ only. */
  autonomous?: boolean;
}
export interface SosAlertResult { careTeamAlerted: boolean; delivery: string; emergencyResources: string[]; notice: Localized }
export interface Ambience { id: string; category: string; label: Localized; url: string }
export interface ClinicalReportData {
  from: string; to: string; generatedAt: string;
  summary: {
    periodDays: number;
    adherence: { percent: number | null; taken: number; daysReported: number };
    crisis: { days: number; daysReported: number };
    sosCount: number;
    sleep: { averageHours: number | null; hoursDays: number; averageQuality: number | null; qualityDays: number };
  };
  series: { date: string; sleepHours: number | null; sleepQuality: number | null; crisisIntensity: number | null; sosCount: number }[];
  criticalEvents: { date: string; crisisIntensity: number | null; sos: { openedAt: string; durationSec: number | null; alerted: boolean }[]; notes: string[] }[];
  caregiver: { shared: boolean; latest: { date: string; band: StrainBand } | null; days: { date: string; band: StrainBand }[] };
}
/** Why a suggestion is shown. Tags use the clinician-approved vocabulary (e.g. `sleep`, `low-effort`). */
export type SupportReason = { code: "difficulty"; tag: string; count: number | null } | { code: "parent_strain" } | { code: "low_effort" } | { code: "method_hard_to_apply" };
export interface SupportItem { id: string; kind: SupportKind; format: SupportFormat; title: Localized; summary: Localized; url: string | null; condition: "ADHD" | "BIPOLAR" | "PSYCHOSIS" | null; reasons: SupportReason[] }
export interface ResourcesResponse { data: SupportItem[]; meta: { degraded: boolean; preview: boolean; awaitingClinicalReview: number; track: string | null } }

// ---------- Child room suggestions (the rule engine's output; a suggestion, never clinical)
export type RoomModule = "calm_corner" | "desk_facing_wall" | "closed_storage" | "acoustic_rug" | "warm_lamp" | "bed_away_from_door";
export type RoomReasonCode = "focus_difficulty_high" | "school_difficulty_high" | "sleep_difficulty_high" | "transitions_difficulty_high" | "conflict_difficulty_high" | "mood_change_noted" | "unusual_experiences_noted" | "condition_default";
export interface LightPreset { intensity: number; temperature: number; color: string }
export interface Hotspot { title: Localized; reason: Localized; reasonCode: RoomReasonCode; count: number | null }
export interface SceneObject { id: RoomItemKey | "rug"; module: RoomModule | null; visible: boolean; position: [number, number, number]; rotation: [number, number, number]; hotspot: Hotspot | null }
export interface RoomSceneConfig {
  styleId: "low_stimulation_focus" | "sleep_wind_down" | "predictable_calm" | "balanced";
  palette: "calm_earth" | "cool_sage" | "soft_neutral";
  ruleVersion: string;
  notice: "SUGGESTION_NOT_CLINICAL";
  environment: { wallColor: string; floorColor: string; decor: boolean; lightingDay: LightPreset; lightingNight: LightPreset; hotspots: Array<Hotspot & { target: "lighting" | "clutter" }> };
  room: RoomConfig;
  objects: SceneObject[];
}
export interface Recommendations { room: SupportItem[]; activities: SupportItem[]; resources: SupportItem[]; roomScene: RoomSceneConfig | null; tonight?: { code: "CALM_EVENING" | "SLEEP_WIND_DOWN" } | null }
export interface Sharing { shareWellbeingWithClinician: boolean; grantedAt: string | null }
export type RoutineSlot = "MORNING" | "HOMEWORK" | "TRANSITION" | "BEDTIME";
/** One routine step: `code` is the label key in the copy, never free text. */
export interface RoutineStep { id: string; slot: RoutineSlot; code: string; doneAt: string | null }
/** The mode the day's observation gives; null when the day has no observation yet. */
export type RoutineMode = "NORMAL" | "LOW_ENERGY" | "CALM";
export interface RoutineView { data: RoutineStep[]; meta: { day: string; mode: RoutineMode | null } }

// The consent payloads the API requires (the server refuses a missing one).
export const CLINICIAN_CONSENTS = { FAMILY_DATA_PROCESSING: true, FAMILY_LEGAL_REPRESENTATIVE: true, FAMILY_CLINICIAN_SHARING: true } as const;
export const AUTONOMOUS_CONSENTS = { FAMILY_DATA_PROCESSING: true, FAMILY_LEGAL_REPRESENTATIVE: true } as const;

export type OrientationScore = 0 | 1 | 2 | 3;
export type OrientationSignal = "ADHD" | "BIPOLAR" | "PSYCHOSIS" | "SAFETY";
/** Parent-answered orientation: an indication to discuss with a professional, never a diagnosis. */
export interface OrientationIndication { id: string; bankVersion: string; signals: OrientationSignal[]; createdAt: string; kind: "INDICATION_NOT_DIAGNOSIS" }
export interface OrientationView {
  available: boolean;
  bankVersion?: string;
  answerScale?: { min: number; max: number };
  questions?: { id: string; text: Localized }[];
  latestIndication?: OrientationIndication | null;
}
export interface OrientationAnswer { data: OrientationIndication | null; support?: { level: string; emergencyResources?: string[]; clinicianNotified?: false } }

const child = (id: string) => `/parent/children/${encodeURIComponent(id)}`;
type One<T> = { data: T };

export const familyApi = {
  me: () => familyRequest<One<ParentProfile>>("GET", "/parent/me"),
  updateMe: (input: { firstName?: string; lastName?: string; phone?: string | null; lang?: "en" | "ar" }) => familyRequest<One<ParentProfile>>("PATCH", "/parent/me", input),
  consents: () => familyRequest<One<Consent[]>>("GET", "/parent/consents"),
  /** Closes and anonymises the parent account. Needs the current password; a wrong one answers 400 `INVALID_PASSWORD`. Throttled server-side. */
  deleteAccount: (password: string) => familyRequest<{ deleted: true }>("DELETE", "/parent/me", { password }),
  /** Public (the token is the proof); the parent API client is used so the one parent transport carries it. */
  verifyEmail: (token: string) => familyRequest<unknown>("POST", "/parent/auth/verify-email", { token }),
  /** Parent session required: answers `{ sent: true }`, `{ alreadyVerified: true }`, or 429 when throttled. */
  resendVerification: () => familyRequest<unknown>("POST", "/parent/auth/verify-email/resend", {}),

  children: () => familyRequest<One<ChildLink[]>>("GET", "/parent/children"),
  addChild: (input: { firstName: string; birthDate: string; relationship: Relationship; isLegalRepresentative: boolean; verificationNote?: string; termsVersion: string }) =>
    familyRequest<One<ChildLink>>("POST", "/parent/children", input),
  updateChild: (id: string, input: Partial<{ firstName: string; birthDate: string; relationship: Relationship; isLegalRepresentative: boolean; verificationNote: string }>) =>
    familyRequest<One<ChildLink>>("PATCH", child(id), input),
  access: (id: string) => familyRequest<One<ChildLink>>("GET", `${child(id)}/access`),
  submit: (id: string, clinicianEmail: string, consentVersion: string) =>
    familyRequest<One<ChildLink>>("POST", `${child(id)}/submit`, { clinicianEmail, consentVersion, consents: CLINICIAN_CONSENTS }),
  /** The parent uses SynQ with no clinician: only the two autonomous consents (no clinician-sharing consent). */
  startAutonomous: (id: string) => familyRequest<One<ChildLink>>("POST", `${child(id)}/start-autonomous`, { consents: AUTONOMOUS_CONSENTS }),
  activate: (id: string, version: number) => familyRequest<One<ChildLink>>("POST", `${child(id)}/activate`, { version, accept: true }),
  withdraw: (id: string, reason?: string) => familyRequest<One<ChildLink>>("POST", `${child(id)}/withdraw`, { reason }),

  overview: (id: string) => familyRequest<One<Overview>>("GET", `${child(id)}/overview`),
  /** Each family save reports a crisis answer to the SOS host (lib/patient/crisis-store) from here, so no screen has to. */
  saveCheckin: (id: string, input: CheckinInput) =>
    guardedFamily(() => familyRequest<One<Observation> & { support?: SupportAnswer }>("PUT", `${child(id)}/checkins`, input), id),
  checkins: (id: string, from?: string, to?: string) => familyRequest<{ data: { parent: Observation[]; child: ChildSelfCheckin[] | null } }>("GET", `${child(id)}/checkins`, undefined, { from, to }),
  removeCheckin: (id: string, date: string) => familyRequest<{ success: boolean }>("DELETE", `${child(id)}/checkins/${date}`),
  writeNote: (id: string, content: string, title?: string) =>
    guardedFamily(() => familyRequest<One<FamilyNote>>("POST", `${child(id)}/journal`, { content, ...(title ? { title } : {}) }), id),
  notes: (id: string, page = 1) => familyRequest<{ data: FamilyNote[]; meta: { total: number; page: number; totalPages?: number } }>("GET", `${child(id)}/journal`, undefined, { page, limit: 20 }),
  removeNote: (id: string, noteId: string) => familyRequest<{ success: boolean }>("DELETE", `${child(id)}/journal/${noteId}`),
  report: (id: string, from?: string, to?: string) => familyRequest<One<Report>>("GET", `${child(id)}/report`, undefined, { from, to }),
  context: (id: string) => familyRequest<One<FamilyContext>>("GET", `${child(id)}/context`),
  guidance: (id: string) => familyRequest<{ data: unknown[]; meta: { published: number; awaitingClinicalReview: number; track: string } }>("GET", `${child(id)}/guidance`),
  resources: (id: string) => familyRequest<ResourcesResponse>("GET", `${child(id)}/resources`),
  /** While the child's clinician is away: who covers and when (only for the caller's own ACTIVE link). */
  careCoverage: (id: string) => familyRequest<CareCoverage>("GET", `${child(id)}/care-coverage`),
  safetyPlan: (id: string) => familyRequest<{ data: SafetyPlan | null; emergencyResources: string[] }>("GET", `${child(id)}/safety-plan`),
  saveSafetyPlan: (id: string, plan: SafetyPlan) => familyRequest<One<SafetyPlan>>("PUT", `${child(id)}/safety-plan`, plan),

  saveEvening: (id: string, input: EveningInput) =>
    guardedFamily(() => familyRequest<{ data: Observation; note: FamilyNote | null; support?: SupportAnswer }>("PUT", `${child(id)}/evening`, input), id),
  sosKit: (id: string) => familyRequest<One<SosKit>>("GET", `${child(id)}/sos/kit`),
  sosOpen: (id: string, input: { id: string; openedAt: string; date: string }) => familyRequest<unknown>("POST", `${child(id)}/sos`, input),
  sosClose: (id: string, eventId: string, closedAt: string) => familyRequest<unknown>("PATCH", `${child(id)}/sos/${encodeURIComponent(eventId)}`, { closedAt }),
  sosAlert: (id: string, eventId: string) => familyRequest<One<SosAlertResult>>("POST", `${child(id)}/sos/${encodeURIComponent(eventId)}/alert`),
  clinicalReport: (id: string, from: string, to: string) => familyRequest<One<ClinicalReportData>>("GET", `${child(id)}/clinical-report`, undefined, { from, to }),
  ambiences: (id: string) => familyRequest<{ data: Ambience[] }>("GET", `${child(id)}/ambiences`),
  /** 404 (feature off) answers `{ available: false }` rather than failing the screen. */
  orientation: (id: string) =>
    familyRequest<{ data: OrientationView }>("GET", `${child(id)}/orientation`).catch((error: unknown): { data: OrientationView } => {
      if (error instanceof ApiError && error.status === 404) return { data: { available: false } };
      throw error;
    }),
  answerOrientation: (id: string, answers: { questionId: string; value: OrientationScore }[]) =>
    guardedFamily(() => familyRequest<OrientationAnswer>("POST", `${child(id)}/orientation`, { answers }), id),

  wellbeing: (days = 30) => familyRequest<{ data: WellbeingDay[] }>("GET", "/parent/wellbeing", undefined, { days }),
  saveWellbeing: (input: WellbeingInput) => familyRequest<One<WellbeingDay>>("PUT", "/parent/wellbeing", input),
  /** The note text is private: it goes to this call only. An URGENT `support` answer must be shown at once. */
  writeSelfNote: (content: string) =>
    guardedFamily(() => familyRequest<{ data: ParentNote; support: UrgentSupport | null }>("POST", "/parent/journal", { content })),
  selfNotes: (page = 1) => familyRequest<{ data: ParentNote[]; meta: { total: number; page: number; totalPages?: number } }>("GET", "/parent/journal", undefined, { page, limit: 20 }),
  removeSelfNote: (noteId: string) => familyRequest<{ success: boolean }>("DELETE", `/parent/journal/${encodeURIComponent(noteId)}`),
  logMethod: (id: string, resourceId: string, applied: MethodApplied, date?: string) =>
    familyRequest<One<MethodLog>>("PUT", `${child(id)}/methods/${encodeURIComponent(resourceId)}`, { applied, ...(date ? { date } : {}) }),
  methods: (id: string, from?: string, to?: string) =>
    familyRequest<{ data: MethodLog[]; meta: { from: string; to: string; adherence: Record<string, { done: number; partly: number; notToday: number }> } }>("GET", `${child(id)}/methods`, undefined, { from, to }),
  support: () => familyRequest<{ data: { strain: StrainView | null; items: SupportItem[] }; meta: { degraded: boolean; preview: boolean; awaitingClinicalReview: number } }>("GET", "/parent/support"),
  recommendations: (id: string) => familyRequest<{ data: Recommendations; meta: { degraded: boolean; preview: boolean; ruleVersion: string | null; awaitingClinicalReview: number } }>("GET", `${child(id)}/recommendations`),
  sharing: (id: string) => familyRequest<One<Sharing>>("GET", `${child(id)}/sharing`),
  setSharing: (id: string, share: boolean) => familyRequest<One<Sharing>>("PUT", `${child(id)}/sharing`, { shareWellbeingWithClinician: share }),
  /** The parent's routine steps for the child on one day (server default: today). */
  routine: (id: string, date?: string) => familyRequest<RoutineView>("GET", `${child(id)}/routine`, undefined, { date }),
  /** Answers the whole day again: a step un-ticked when the mode no longer plans it is removed, so the list is the truth. */
  setRoutineStep: (id: string, itemId: string, done: boolean) => familyRequest<RoutineView>("PATCH", `${child(id)}/routine/${encodeURIComponent(itemId)}`, { done }),
};
