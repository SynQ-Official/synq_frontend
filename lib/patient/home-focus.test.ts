import { describe, expect, it } from "vitest";
import type { Checkin } from "@/lib/api/patient-types";
import { readWellbeing } from "./home";

const checkin = (focus: number | null): Checkin => ({
  id: "c1", date: "2026-12-04", mood: 3, energy: 3, focus, sleepHours: 7, goals: [], createdAt: "", updatedAt: "",
});

describe("readWellbeing with a focus-less check-in", () => {
  it("shows focus as not answered, never as 0", () => {
    expect(readWellbeing("focus", checkin(null))).toEqual({ key: "focus", value: null, display: "—" });
  });

  it("still reads an answered focus", () => {
    expect(readWellbeing("focus", checkin(4))).toEqual({ key: "focus", value: 8, display: "4/5" });
  });
});
