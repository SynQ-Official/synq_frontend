import { describe, expect, it } from "vitest";
import { NEW_ENTRY_IS_PRIVATE, canShareEntries, hasUnsharedClinician, resolvePrivacy, shareMode, switchDisabled } from "./journal-privacy";

describe("an active clinician who does not receive the journal", () => {
  it("is reported when sharing is possible but one active consent is NONE", () => {
    expect(hasUnsharedClinician([consent("FULL"), consent("NONE")])).toBe(true);
    expect(hasUnsharedClinician([consent("FULL")])).toBe(false);
    expect(hasUnsharedClinician([consent("FULL", "PENDING"), consent("FULL")])).toBe(false);
  });
});

const consent = (journal: "NONE" | "FLAGGED_EXCERPTS" | "FULL", status = "ACTIVE") => ({ status, categories: { journal } });

describe("journal privacy", () => {
  it("new entry is private", () => {
    expect(NEW_ENTRY_IS_PRIVATE).toBe(true);
  });

  it("is unknown while the consents are loading or failed", () => {
    expect(shareMode(undefined)).toBe("UNKNOWN");
  });

  it("has no clinician when no consent is active", () => {
    expect(shareMode([])).toBe("NO_CLINICIAN");
    expect(shareMode([consent("FULL", "PENDING")])).toBe("NO_CLINICIAN");
  });

  it("is NONE when every active clinician has level NONE", () => {
    expect(shareMode([consent("NONE")])).toBe("NONE");
  });

  it("follows the single sharing level", () => {
    expect(shareMode([consent("FULL")])).toBe("FULL");
    expect(shareMode([consent("FLAGGED_EXCERPTS")])).toBe("FLAGGED_EXCERPTS");
  });

  it("sharing is enabled when ANY active clinician is above NONE, and FULL wording only if every sharer is FULL", () => {
    expect(shareMode([consent("FULL"), consent("NONE")])).toBe("FULL");
    expect(shareMode([consent("FULL"), consent("FLAGGED_EXCERPTS")])).toBe("MIXED");
    expect(canShareEntries(shareMode([consent("FULL"), consent("NONE")]))).toBe(true);
  });

  it("sharing is off for every mode without a sharing clinician", () => {
    for (const mode of ["UNKNOWN", "NO_CLINICIAN", "NONE"] as const) expect(canShareEntries(mode)).toBe(false);
    for (const mode of ["FULL", "FLAGGED_EXCERPTS", "MIXED"] as const) expect(canShareEntries(mode)).toBe(true);
  });

  it("a new entry is kept private when sharing is not possible", () => {
    expect(resolvePrivacy({ isNew: true, isPrivate: false, mode: "UNKNOWN" })).toBe(true);
    expect(resolvePrivacy({ isNew: true, isPrivate: false, mode: "NO_CLINICIAN" })).toBe(true);
    expect(resolvePrivacy({ isNew: true, isPrivate: false, mode: "FULL" })).toBe(false);
  });

  it("an edit keeps the patient's choice: switching sharing off always works, sharing without a clinician does not", () => {
    expect(resolvePrivacy({ isNew: false, isPrivate: false, mode: "NO_CLINICIAN" })).toBe(false);
    expect(resolvePrivacy({ isNew: false, isPrivate: true, mode: "FULL" })).toBe(true);
  });

  it("the switch is locked only while it would turn sharing on without a clinician", () => {
    expect(switchDisabled({ isPrivate: true, mode: "NONE" })).toBe(true);
    expect(switchDisabled({ isPrivate: true, mode: "UNKNOWN" })).toBe(true);
    expect(switchDisabled({ isPrivate: false, mode: "NO_CLINICIAN" })).toBe(false);
    expect(switchDisabled({ isPrivate: true, mode: "FULL" })).toBe(false);
  });
});
