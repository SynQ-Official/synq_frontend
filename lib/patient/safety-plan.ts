import { safetyPlanApi } from "@/lib/api/patient";
import type { SafetyPlan, TrustedContact } from "@/lib/api/patient-types";
import { sessionKey, SAFETY_PLAN_CACHE_KEY } from "@/lib/api/tokens";

/**
 * The safety plan kept on this device for Crisis Mode, which reads it and never asks the network. It is stored per
 * patient (`synq_safety_plan:<userId>`) under the user of THIS tab's session, so another tab's sign-in cannot move it.
 * It is removed with the session (see lib/api/tokens.ts).
 */
type Input = Parameters<typeof safetyPlanApi.update>[0];

const planKey = (): string | null => sessionKey(SAFETY_PLAN_CACHE_KEY);

/** Only an answer of the expected shape is kept: an object with `trustedContact` (null, or a contact with a name and a phone). */
function isPlan(value: unknown): value is SafetyPlan {
  if (typeof value !== "object" || value === null || !("trustedContact" in value)) return false;
  const contact: unknown = (value as { trustedContact: unknown }).trustedContact;
  if (contact === null) return true;
  const { name, phone } = (contact ?? {}) as Partial<TrustedContact>;
  return typeof contact === "object" && typeof name === "string" && typeof phone === "string";
}

/** The last plan this device saw for this tab's patient, or null (none yet, or nobody signed in). */
export function readCachedSafetyPlan(): SafetyPlan | null {
  const key = planKey();
  if (typeof window === "undefined" || !key) return null;
  try {
    const plan: unknown = JSON.parse(window.localStorage.getItem(key) ?? "null");
    return isPlan(plan) ? plan : null;
  } catch {
    return null;
  }
}

/** Stores a plan only while the patient it was asked for is still this tab's patient: a late answer never lands on someone else. */
function cacheFor(key: string | null, plan: SafetyPlan): void {
  if (typeof window === "undefined" || !key || planKey() !== key) return;
  try {
    window.localStorage.setItem(key, JSON.stringify(plan));
  } catch {
    /* storage unavailable: Crisis Mode still shows the emergency numbers and the generic message */
  }
}

/** Bumped by every save: a fetch that started before a save must not replace what the save just stored. */
let saves = 0;

/** Fetches the plan when the patient session opens. A failed or stale fetch keeps the cached plan (null is returned). */
export async function refreshSafetyPlan(): Promise<SafetyPlan | null> {
  const key = planKey();
  if (!key) return null;
  const savesAtStart = saves;
  try {
    const plan: unknown = await safetyPlanApi.get();
    if (savesAtStart !== saves || !isPlan(plan)) return null;
    cacheFor(key, plan);
    return plan;
  } catch {
    return null;
  }
}

/** Sets or removes (null) the trusted contact; the answer becomes the cached plan. */
export async function saveTrustedContact(contact: Input | null): Promise<SafetyPlan> {
  const key = planKey();
  const plan: unknown = await safetyPlanApi.update(contact);
  if (!isPlan(plan)) throw new Error("The safety plan answer has an unexpected shape");
  saves += 1;
  cacheFor(key, plan);
  return plan;
}

const DIALABLE = /^\+?[\d\s().-]{3,24}$/;
const THREE_DIGITS = /(\D*\d){3}/;

/** The API's rule for a trusted contact's number: dialable characters, at least three digits. */
export function isDialable(phone: string): boolean {
  const value = phone.trim();
  return DIALABLE.test(value) && THREE_DIGITS.test(value);
}
