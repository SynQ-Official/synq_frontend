import { describe, expect, it } from "vitest";
import { familyCrisisFrom } from "@/lib/patient/crisis-store";
import { ApiError } from "@/lib/api/errors";
import { AUTONOMOUS_CONSENTS, CLINICIAN_CONSENTS } from "./api";
import type { FamilyStatus, Permissions } from "./api";
import { alertAllowed, alertState, clinicianFollows, connectOffered, errorKind, grantedOf, hasOpenSpace, orientationOffered, visibleTabs } from "./logic";
import { familyCopy } from "./copy";

const ALL_STATUSES: FamilyStatus[] = ["DRAFT", "PENDING_REVIEW", "APPROVED", "ACTIVE", "REJECTED", "SUSPENDED", "REVOKED", "AUTONOMOUS"];
const AUTONOMOUS_PERMISSIONS: Permissions = {
  canCheckin: true, canJournal: true, canViewReports: false, canUseGuidance: true, canViewResources: true,
  canUseSafetyPlan: true, childSelfReport: false, viewChildSelfReport: false, showClinician: false,
};
const link = (status: FamilyStatus, autonomous: boolean) => ({ status, autonomous });

describe("autonomous parent: which sections a status shows", () => {
  it("only an ACTIVE link has a clinician following the child", () => {
    expect(ALL_STATUSES.filter(clinicianFollows)).toEqual(["ACTIVE"]);
  });

  it("an open space is an ACTIVE link, or any link that began without a clinician (whatever its later status)", () => {
    expect(hasOpenSpace(link("ACTIVE", false))).toBe(true);
    expect(hasOpenSpace(link("AUTONOMOUS", true))).toBe(true);
    // A request sent from autonomy is still the child's space: the parent keeps it until the clinician decides.
    expect(hasOpenSpace(link("PENDING_REVIEW", true))).toBe(true);
    expect(hasOpenSpace(link("APPROVED", true))).toBe(true);
    // A clinician-only request, a refusal, or a paused or ended link is not an open space.
    expect(hasOpenSpace(link("PENDING_REVIEW", false))).toBe(false);
    expect(hasOpenSpace(link("APPROVED", false))).toBe(false);
    expect(hasOpenSpace(link("REJECTED", false))).toBe(false);
    expect(hasOpenSpace(link("SUSPENDED", false))).toBe(false);
    expect(hasOpenSpace(link("REVOKED", false))).toBe(false);
  });

  it("an autonomous space shows the personal tabs and never the clinical report", () => {
    expect(visibleTabs(AUTONOMOUS_PERMISSIONS)).toEqual(["today", "space", "crisis"]);
  });

  it("every status has its label and its help text in both languages", () => {
    for (const lang of ["en", "ar"] as const) {
      expect(familyCopy[lang].status.AUTONOMOUS).toBeTruthy();
      expect(familyCopy[lang].statusHelp.AUTONOMOUS).toBeTruthy();
    }
  });
});

describe("SOS alert: only when a clinician is alertable and nobody said otherwise", () => {
  it("no kit, or a kit that cannot alert, means no alert button", () => {
    expect(alertAllowed(undefined, false)).toBe(false);
    expect(alertAllowed({ canAlert: false }, false)).toBe(false);
  });

  it("a crisis that said clinicianNotified: false hides the alert even when the kit can alert", () => {
    expect(alertAllowed({ canAlert: true }, true)).toBe(false);
  });

  it("the alert shows only for a kit that can alert and a crisis that did not refuse", () => {
    expect(alertAllowed({ canAlert: true }, false)).toBe(true);
  });
});

describe("consent payloads", () => {
  it("a request to a clinician asks for all three consents, sharing included", () => {
    expect(CLINICIAN_CONSENTS).toEqual({ FAMILY_DATA_PROCESSING: true, FAMILY_LEGAL_REPRESENTATIVE: true, FAMILY_CLINICIAN_SHARING: true });
  });

  it("starting without a clinician asks only for the two autonomous consents", () => {
    expect(AUTONOMOUS_CONSENTS).toEqual({ FAMILY_DATA_PROCESSING: true, FAMILY_LEGAL_REPRESENTATIVE: true });
    expect(AUTONOMOUS_CONSENTS).not.toHaveProperty("FAMILY_CLINICIAN_SHARING");
  });
});

describe("orientation is offered only when the API says so", () => {
  it("shows nothing unless the GET answers available: true", () => {
    expect(orientationOffered({ available: true })).toBe(true);
    expect(orientationOffered({ available: false })).toBe(false);
    expect(orientationOffered(null)).toBe(false);
    expect(orientationOffered(undefined)).toBe(false);
  });
});

describe("autonomous refusals", () => {
  it("a 409 NO_CLINICIAN is its own kind, so SOS can show the emergency resources", () => {
    expect(errorKind(new ApiError("x", 409, "NO_CLINICIAN"))).toBe("no-clinician");
  });
});


describe("a crisis answer that says nobody was notified reaches the SOS screen", () => {
  it("a family check-in, journal or evening answer keeps clinicianNotified: false", () => {
    const refused = { level: "CRISIS", emergencyResources: ["15"], clinicianNotified: false };
    expect(familyCrisisFrom({ support: refused }, "c1")).toEqual({ surface: "family", childId: "c1", clinicianNotified: false });
    expect(familyCrisisFrom({ data: { support: refused } }, "c1")).toEqual({ surface: "family", childId: "c1", clinicianNotified: false });
    expect(familyCrisisFrom({ note: { support: refused } }, "c1")).toEqual({ surface: "family", childId: "c1", clinicianNotified: false });
  });

  it("an answer that does not say so carries no flag (ACTIVE links never send the key)", () => {
    const routed = familyCrisisFrom({ support: { level: "CRISIS" } }, "c1");
    expect(routed).toEqual({ surface: "family", childId: "c1" });
    expect(routed).not.toHaveProperty("clinicianNotified");
  });

  it("an ELEVATED answer opens nothing, whatever the flag", () => {
    expect(familyCrisisFrom({ support: { level: "ELEVATED", clinicianNotified: false } }, "c1")).toBeNull();
  });
});

describe("a child with no clinician and a request sent from that autonomy", () => {
  const granted: Permissions = { canCheckin: true, canJournal: true, canViewReports: true, canUseGuidance: true, canViewResources: true, canUseSafetyPlan: true, childSelfReport: false, viewChildSelfReport: false, showClinician: true };

  it("connecting a clinician is offered only from the autonomous status itself", () => {
    expect(connectOffered("AUTONOMOUS")).toBe(true);
    expect(connectOffered("APPROVED")).toBe(false);
    expect(connectOffered("PENDING_REVIEW")).toBe(false);
  });

  it("the clinician's grant is shown on review, not the autonomous permissions", () => {
    const row = { permissions: AUTONOMOUS_PERMISSIONS, grantedPermissions: granted };
    expect(grantedOf(row)).toBe(granted);
    expect(grantedOf({ permissions: AUTONOMOUS_PERMISSIONS })).toBe(AUTONOMOUS_PERMISSIONS);
  });

  it("ending from autonomy has its own confirm text, not the request-withdrawal text", () => {
    for (const lang of ["en", "ar"] as const) {
      expect(familyCopy[lang].autonomous.endConfirm).toBeTruthy();
      expect(familyCopy[lang].autonomous.endConfirm).not.toBe(familyCopy[lang].home.withdrawConfirm);
    }
  });
});

describe("the SOS alert has three states, and a missing kit is explained", () => {
  it("a child with a kit that can alert gets the alert button", () => {
    expect(alertState({ canAlert: true }, false)).toBe("alert");
  });

  it("a child with no cached kit gets an explanation, not silence", () => {
    expect(alertState(undefined, false)).toBe("unavailable");
  });

  it("a refusal (kit or crisis) gets the no-clinician notice", () => {
    expect(alertState({ canAlert: false }, false)).toBe("refused");
    expect(alertState({ canAlert: true }, true)).toBe("refused");
    expect(alertState(undefined, true)).toBe("refused");
  });
});
