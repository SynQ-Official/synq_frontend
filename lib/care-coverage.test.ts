import { describe, expect, it } from "vitest";
import { coverageCopy, coverageLine, coverageView, type CareCoverage, type CareCoverageAbsence } from "./care-coverage";

const absence = (overrides: Partial<CareCoverageAbsence> = {}): CareCoverageAbsence => ({
  startsAt: "2026-12-10T08:00:00.000Z",
  endsAt: "2026-12-20T08:00:00.000Z",
  clinicianName: "Dr Ana Ben",
  relay: { name: "Karim Haddad" },
  ...overrides,
});

describe("coverageView", () => {
  it("shows nothing when the answer failed, is missing or lists no absence", () => {
    expect(coverageView(undefined)).toBeNull();
    expect(coverageView(null)).toBeNull();
    expect(coverageView({ data: [], emergencyResources: ["Line: 116"] })).toBeNull();
    expect(coverageView({ data: undefined as unknown as CareCoverageAbsence[], emergencyResources: [] })).toBeNull();
  });

  it("returns the absences with their emergency resources", () => {
    const coverage: CareCoverage = { data: [absence()], emergencyResources: ["Samaritans 116 123"] };
    expect(coverageView(coverage)).toEqual({ absences: [absence()], resources: ["Samaritans 116 123"] });
  });

  it("drops malformed or blank resource lines instead of showing them", () => {
    const coverage = { data: [absence()], emergencyResources: ["Line: 116", "  ", 42 as unknown as string] };
    expect(coverageView(coverage)?.resources).toEqual(["Line: 116"]);
    expect(coverageView({ data: [absence()] } as unknown as CareCoverage)?.resources).toEqual([]);
  });
});

describe("coverageLine", () => {
  it("names the clinician and the relay in English", () => {
    const line = coverageLine(absence(), "en");
    expect(line.who).toBe("Dr Ana Ben is away");
    expect(line.relay).toBe("Karim Haddad is covering.");
    expect(line.dates).toContain("to");
  });

  it("falls back to 'your clinician' when the name is hidden", () => {
    expect(coverageLine(absence({ clinicianName: null }), "en").who).toBe("Your clinician is away");
  });

  it("says a relay clinician covers when the relay has no name", () => {
    expect(coverageLine(absence({ relay: { name: null } }), "en").relay).toBe("A relay clinician is covering.");
  });

  it("says plainly that no relay clinician is assigned when there is none", () => {
    expect(coverageLine(absence({ relay: null }), "en").relay).toBe(coverageCopy.en.noRelay);
    expect(coverageCopy.en.noRelay).toBe("No relay clinician is assigned.");
  });

  it("formats the dates in the viewer's locale (Arabic digits and words for ar)", () => {
    const en = coverageLine(absence(), "en").dates;
    const ar = coverageLine(absence(), "ar").dates;
    expect(ar).toContain("إلى");
    expect(ar).not.toBe(en);
  });
});

describe("coverage copy", () => {
  it("every key is written in English and Arabic, and the Arabic is translated", () => {
    for (const key of Object.keys(coverageCopy.en) as (keyof typeof coverageCopy.en)[]) {
      expect(coverageCopy.ar[key], key).toBeDefined();
      if (typeof coverageCopy.en[key] === "string") expect(coverageCopy.ar[key], key).not.toBe(coverageCopy.en[key]);
    }
  });
});

describe("audit fixes", () => {
  const NOW = new Date("2026-12-15T12:00:00.000Z");

  it("drops absences that already ended and shows nothing when none is left", () => {
    const past = absence({ startsAt: "2026-11-01T08:00:00.000Z", endsAt: "2026-11-10T08:00:00.000Z" });
    const live = absence({ clinicianName: "Dr Live" });
    expect(coverageView({ data: [past, live], emergencyResources: [] }, NOW)?.absences).toEqual([live]);
    expect(coverageView({ data: [past], emergencyResources: [] }, NOW)).toBeNull();
  });

  it("keeps the emergency block unconditional: an empty resource list is a view with no resources, not nothing", () => {
    expect(coverageView({ data: [absence()], emergencyResources: [] }, NOW)).toEqual({ absences: [absence()], resources: [] });
  });

  it("names the child's clinician on the family surface", () => {
    expect(coverageLine(absence({ clinicianName: null }), "en", "family").who).toBe("Your child's clinician is away");
    expect(coverageLine(absence({ clinicianName: null }), "ar", "family").who).toBe("معالج طفلك غير متاح حاليًا");
    expect(coverageLine(absence({ clinicianName: "Dr Ana Ben" }), "en", "family").who).toBe("Dr Ana Ben is away");
  });

  it("the lead never says someone covers, so it cannot contradict 'no relay clinician is assigned'", () => {
    for (const lang of ["en", "ar"] as const) {
      expect(coverageCopy[lang].lead).not.toMatch(/cover|تغطي|يغطي/);
    }
  });
});
