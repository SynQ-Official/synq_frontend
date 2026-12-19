import { ApiError } from "@/lib/api/errors";
import { crisisSupport, type SupportAnswer } from "./support";

/** What a response asks for: Crisis Mode in the patient app, or the SOS screen in the family app. */
export type CrisisRequest = { surface: "patient"; resources: string[] } | { surface: "family"; childId?: string; clinicianNotified?: false };
export type CrisisState = CrisisRequest & { opener: HTMLElement | null };

/** The `support` property of a response object, whatever its other fields (undefined when absent). */
function supportOf(value: unknown): unknown {
  return value && typeof value === "object" && "support" in value ? (value as { support: unknown }).support : undefined;
}

function isCrisis(support: unknown): support is SupportAnswer {
  return support !== null && typeof support === "object" && crisisSupport({ support: support as SupportAnswer }) !== null;
}

/** The patient answer's support (top level: check-in, journal entry), or null. */
export function patientCrisisFrom(response: object): CrisisRequest | null {
  const support = supportOf(response);
  return isCrisis(support) ? { surface: "patient", resources: support.emergencyResources ?? [] } : null;
}

/**
 * The family answer's support, read from every place the API puts it: a check-in or an evening at the top
 * (`support`), a journal note inside `data`, an evening's note inside `note`. Null when none is a crisis.
 */
export function familyCrisisFrom(response: object, childId?: string): CrisisRequest | null {
  const supports = [supportOf(response), supportOf((response as { data?: unknown }).data), supportOf((response as { note?: unknown }).note)];
  if (!supports.some(isCrisis)) return null;
  // An autonomous child with nobody notified: the answer says so, and the SOS screen must not offer an alert.
  const refused = supports.some((s) => isCrisis(s) && (s as SupportAnswer).clinicianNotified === false);
  return refused ? { surface: "family", childId, clinicianNotified: false } : { surface: "family", childId };
}

let current: CrisisState | null = null;
const listeners = new Set<() => void>();

function emit() {
  for (const listener of listeners) listener();
}

export function subscribeCrisis(listener: () => void): () => void {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

export function getCrisis(): CrisisState | null {
  return current;
}

/** Opens the crisis. The opener is the element focused at that moment, so closing can give focus back to it. */
export function openCrisis(request: CrisisRequest): void {
  const active = typeof document !== "undefined" && document.activeElement instanceof HTMLElement ? document.activeElement : null;
  current = { ...request, opener: current?.opener ?? active };
  emit();
}

export function closeCrisis(): void {
  if (current === null) return;
  current = null;
  emit();
}

/** Bumped on sign-out or account change: a request started before it must not open a crisis afterwards. */
let epoch = 0;

/** Sign-out or account change: clears the open crisis and drops every report still in flight. */
export function resetCrisis(): void {
  epoch += 1;
  closeCrisis();
}

/** Called by the API clients on every response: no caller can forget to report a crisis. Returns the response unchanged. */
export function reportPatientSupport<T extends object>(response: T): T {
  const request = patientCrisisFrom(response);
  if (request) openCrisis(request);
  return response;
}

export function reportFamilySupport<T extends object>(response: T, childId?: string): T {
  const request = familyCrisisFrom(response, childId);
  if (request) openCrisis(request);
  return response;
}

/** The API clients' wrappers: the report is kept only if no sign-out happened while the request was in flight. */
export function guardedPatient<T extends object>(send: () => Promise<T>): Promise<T> {
  const started = epoch;
  return send().then(
    (response) => (started === epoch ? reportPatientSupport(response) : response),
    // A flagged message refused by the API (e.g. EMAIL_NOT_VERIFIED) carries its support in the error body: same screen.
    (error: unknown) => {
      if (started === epoch && error instanceof ApiError && error.payload && typeof error.payload === "object") reportPatientSupport(error.payload);
      throw error;
    },
  );
}

export function guardedFamily<T extends object>(send: () => Promise<T>, childId?: string): Promise<T> {
  const started = epoch;
  return send().then((response) => (started === epoch ? reportFamilySupport(response, childId) : response));
}
