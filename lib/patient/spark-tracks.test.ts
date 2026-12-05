import { describe, expect, it } from "vitest";
import { navFor } from "@/components/patient/shell/nav";
import { hasSpark } from "@/lib/api/patient-types";
import { TOUR_STEPS } from "@/lib/patient/tour";

const SPARK_TRACKS = ["ADHD", "BIPOLAR", "SCHIZOPHRENIA"] as const;

describe("Spark is offered to the three tracks", () => {
  it("navFor shows spark for BIPOLAR and SCHIZOPHRENIA", () => {
    for (const track of ["BIPOLAR", "SCHIZOPHRENIA"] as const) {
      expect(navFor(track).map((item) => item.key)).toContain("spark");
    }
  });

  it("navFor hides spark for an unspecified track and before the track is known", () => {
    expect(navFor("UNSPECIFIED").map((item) => item.key)).not.toContain("spark");
    expect(navFor(undefined).map((item) => item.key)).not.toContain("spark");
  });

  it("tour includes spark for the three tracks", () => {
    for (const track of SPARK_TRACKS) {
      expect(TOUR_STEPS.some((step) => step.id === "spark" && (!step.tracks || step.tracks.includes(track)))).toBe(true);
      expect(TOUR_STEPS.some((step) => step.id === "nav-spark" && (!step.tracks || step.tracks.includes(track)))).toBe(true);
    }
  });

  it("hasSpark matches exactly the three tracks", () => {
    expect(SPARK_TRACKS.every((track) => hasSpark(track))).toBe(true);
    expect(hasSpark("UNSPECIFIED")).toBe(false);
    expect(hasSpark(undefined)).toBe(false);
  });
});
