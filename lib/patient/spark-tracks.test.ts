import { describe, expect, it } from "vitest";
import { navFor } from "@/components/patient/shell/nav";
import { hasSpark } from "@/lib/api/patient-types";
import { TOUR_STEPS } from "@/lib/patient/tour";

const tourHas = (id: string, track: "ADHD" | "BIPOLAR" | "SCHIZOPHRENIA") =>
  TOUR_STEPS.some((step) => step.id === id && (!step.tracks || step.tracks.includes(track)));

describe("Spark is the ADHD tool; bipolar and schizophrenia get the library", () => {
  it("navFor: spark for ADHD only, library for bipolar and schizophrenia only", () => {
    expect(navFor("ADHD").map((item) => item.key)).toContain("spark");
    expect(navFor("ADHD").map((item) => item.key)).not.toContain("library");
    for (const track of ["BIPOLAR", "SCHIZOPHRENIA"] as const) {
      expect(navFor(track).map((item) => item.key)).not.toContain("spark");
      expect(navFor(track).map((item) => item.key)).toContain("library");
    }
  });

  it("navFor hides spark for an unspecified track and before the track is known", () => {
    expect(navFor("UNSPECIFIED").map((item) => item.key)).not.toContain("spark");
    expect(navFor(undefined).map((item) => item.key)).not.toContain("spark");
  });

  it("tour shows the spark steps to ADHD only", () => {
    expect(tourHas("spark", "ADHD") && tourHas("nav-spark", "ADHD")).toBe(true);
    for (const track of ["BIPOLAR", "SCHIZOPHRENIA"] as const) {
      expect(tourHas("spark", track) || tourHas("nav-spark", track)).toBe(false);
    }
  });

  it("hasSpark is true for ADHD alone", () => {
    expect(hasSpark("ADHD")).toBe(true);
    for (const track of ["BIPOLAR", "SCHIZOPHRENIA", "UNSPECIFIED", undefined]) expect(hasSpark(track)).toBe(false);
  });
});
