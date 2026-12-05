/** A new journal entry is private until the patient chooses to share it with a clinician. */
export const NEW_ENTRY_IS_PRIVATE = true;

/**
 * What the "Share with my psychologist" switch can do, from the clinician consents.
 * UNKNOWN: the consents are loading or failed. NO_CLINICIAN: no active consent. NONE: active consents, all at NONE.
 * FULL / FLAGGED_EXCERPTS: every sharing clinician has that level. MIXED: sharing clinicians differ.
 */
export type ShareMode = "UNKNOWN" | "NO_CLINICIAN" | "NONE" | "FULL" | "FLAGGED_EXCERPTS" | "MIXED";

type Level = "NONE" | "FLAGGED_EXCERPTS" | "FULL";
type ConsentLike = { status: string; categories: { journal: Level } };

/** The sharing picture across the active clinicians. Sharing is possible when ANY active clinician is above NONE. */
export function shareMode(consents: readonly ConsentLike[] | undefined): ShareMode {
  if (!consents) return "UNKNOWN";
  const active = consents.filter((consent) => consent.status === "ACTIVE").map((consent) => consent.categories.journal);
  if (active.length === 0) return "NO_CLINICIAN";
  const sharing = active.filter((level) => level !== "NONE");
  if (sharing.length === 0) return "NONE";
  if (sharing.every((level) => level === "FULL")) return "FULL";
  if (sharing.every((level) => level === "FLAGGED_EXCERPTS")) return "FLAGGED_EXCERPTS";
  return "MIXED";
}

/** True when an active clinician is at NONE: sharing may reach other clinicians but not this one. */
export function hasUnsharedClinician(consents: readonly ConsentLike[] | undefined): boolean {
  return (consents ?? []).some((consent) => consent.status === "ACTIVE" && consent.categories.journal === "NONE");
}

/** True when at least one clinician can receive entries (text or passages). */
export function canShareEntries(mode: ShareMode): boolean {
  return mode === "FULL" || mode === "FLAGGED_EXCERPTS" || mode === "MIXED";
}

/**
 * The privacy an entry is saved with. A new entry is kept private when sharing is not possible. An edit keeps the
 * patient's own choice: turning sharing off is always allowed (see switchDisabled), turning it on is blocked by the switch.
 */
export function resolvePrivacy({ isNew, isPrivate, mode }: { isNew: boolean; isPrivate: boolean; mode: ShareMode }): boolean {
  return isNew ? isPrivate || !canShareEntries(mode) : isPrivate;
}

/** The switch is locked only when it would turn sharing on with nobody able to receive it. Turning it off is never locked. */
export function switchDisabled({ isPrivate, mode }: { isPrivate: boolean; mode: ShareMode }): boolean {
  return isPrivate && !canShareEntries(mode);
}
