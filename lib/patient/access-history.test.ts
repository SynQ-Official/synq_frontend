import { describe, expect, it } from "vitest";
import { patientCopy } from "@/lib/i18n/patient";
import { accessLabel } from "./access-history";

// Every PsychologistAuditAction the API can return for a patient's history (ACCESS_DENIED is never listed).
const AUDIT_ACTIONS = [
  "LOGIN", "PATIENT_VIEWED", "ASSESSMENT_VIEWED", "PROGRESS_VIEWED", "JOURNAL_VIEWED", "REVIEW_CREATED", "REVIEW_UPDATED",
  "NOTE_CREATED", "NOTE_UPDATED", "NOTE_ARCHIVED", "SESSION_CREATED", "SESSION_UPDATED", "SESSION_COMPLETED", "CASELOAD_VIEWED",
  "REPORT_VIEWED", "REPORT_ACKNOWLEDGED", "REPORT_ANNOTATED", "REPORT_EXPORTED", "ALERT_ACKNOWLEDGED", "ALERT_RESOLVED",
  "THRESHOLD_UPDATED", "RELAPSE_SIGNATURE_UPDATED", "EXERCISE_ASSIGNED", "GOAL_SET", "MEDICATION_UPDATED", "DIAGNOSIS_REVISED",
  "EXCERPT_VIEWED", "MESSAGE_SENT", "COVERAGE_CREATED", "ASSIGNMENT_ACCEPTED", "ASSIGNMENT_DECLINED", "AMBIENCE_ACTIVATION_UPDATED",
  "LICENSE_RESUBMITTED", "LUMINA_INSIGHTS_VIEWED", "LUMINA_INSIGHT_RATED", "SAFETY_PLAN_UPDATED",
];

describe("access history labels", () => {
  const en = patientCopy.en.settings.access.actions;
  const ar = patientCopy.ar.settings.access.actions;

  it("gives every known action a label in each language", () => {
    for (const action of AUDIT_ACTIONS) {
      expect(accessLabel(en, action)).not.toBe(en.OTHER);
      expect(accessLabel(ar, action)).not.toBe(ar.OTHER);
      expect(accessLabel(en, action)).not.toMatch(/^[A-Z_]+$/);
    }
  });

  it("falls back to the generic line for an unknown action", () => {
    expect(accessLabel(en, "SOMETHING_NEW")).toBe(en.OTHER);
    expect(accessLabel(ar, "SOMETHING_NEW")).toBe(ar.OTHER);
  });

  it("never reads inherited object keys as labels", () => {
    expect(accessLabel(en, "constructor")).toBe(en.OTHER);
    expect(accessLabel(en, "__proto__")).toBe(en.OTHER);
  });
});
