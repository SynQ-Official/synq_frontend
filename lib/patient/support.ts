/** Emergency support as the API sends it: present only when a safety rule was met. */
export type SupportAnswer = { level: string; emergencyResources?: string[]; /** Family answers only: false when no practitioner was notified. */ clinicianNotified?: boolean };

/** CRISIS (patient and family journal, check-ins) and URGENT (the parent's own note). ELEVATED stays inline. */
const FULL_SCREEN_LEVELS = new Set(["CRISIS", "URGENT"]);

/** The support that opens Crisis Mode full screen, or null. */
export function crisisSupport(response: { support?: SupportAnswer | null }): SupportAnswer | null {
  const support = response.support;
  return support && FULL_SCREEN_LEVELS.has(support.level) ? support : null;
}
