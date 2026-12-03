"use client";

import { useCallback, useState } from "react";
import { ApiError } from "@/lib/api/client";
import { checkinsApi, sparkApi, type CheckinInput, type CheckinSchedule, type CheckinScheduleInput } from "@/lib/api/patient";
import type { Checkin, DailyReport, GoalStatus } from "@/lib/api/patient-types";
import { saveCheckinThenSpark } from "@/lib/patient/checkin-spark";
import { currentStreak, localDay } from "@/lib/patient/format";
import type { SupportAnswer } from "@/lib/patient/support";
import { usePatient } from "@/hooks/patient/usePatient";
import { invalidatePatientData, usePatientResource } from "@/hooks/usePatientResource";

/** Today's check-in, or null when the patient has not checked in yet. */
export function useTodayCheckin() {
  const day = localDay();
  return usePatientResource<Checkin | null>(`checkins:today:${day}`, async (signal) => (await checkinsApi.today(day, signal)).data);
}

/** The patient's check-in schedule from the server (null until set). Under "checkins", so a submitted check-in refreshes `today`. */
export function useCheckinSchedule() {
  return usePatientResource<CheckinSchedule | null>("checkins:schedule", async (signal) => (await checkinsApi.schedule(signal)).data);
}

export async function saveCheckinSchedule(input: CheckinScheduleInput): Promise<CheckinSchedule> {
  const { data } = await checkinsApi.setSchedule(input);
  invalidatePatientData("checkins:schedule");
  return data;
}

/** The last `days` check-ins, oldest first, plus the streak they imply. */
export function useCheckinHistory(days = 30) {
  const to = new Date();
  const from = new Date();
  from.setDate(to.getDate() - (days - 1));
  const range = { from: localDay(from), to: localDay(to) };
  const resource = usePatientResource<Checkin[]>(`checkins:list:${range.from}:${range.to}`, async (signal) => (await checkinsApi.list(range, signal)).data);
  const streak = resource.data ? currentStreak(resource.data.map((row) => row.date)) : 0;
  return { ...resource, streak };
}

/** The patient's own check-in report for a calendar month (built by the longitudinal service). */
export function useMonthlyCheckinReport(year: number, month: number) {
  return usePatientResource<DailyReport>(
    `reports:checkin-monthly:${year}-${month}`,
    async (signal) => (await checkinsApi.monthlyReport(year, month, signal)).data,
    { staleMs: 60_000 },
  );
}

/**
 * A crisis answer opens Crisis Mode from the API client (lib/api/patient.ts), so no caller has to handle it. After a
 * saved check-in, Spark is re-planned from here (not from a mounted view), so it runs whatever screen is showing.
 */
export function useSubmitCheckin() {
  const [isSubmitting, setSubmitting] = useState(false);
  const [error, setError] = useState<ApiError | Error | null>(null);
  const { profile } = usePatient();
  const track = profile.track;

  const submit = useCallback(async (input: CheckinInput): Promise<{ checkin: Checkin; support: SupportAnswer | null } | null> => {
    setSubmitting(true);
    setError(null);
    try {
      const { checkin, support } = await saveCheckinThenSpark({ ...input, date: localDay() }, track, {
        create: checkinsApi.create,
        invalidate: invalidatePatientData,
        replan: sparkApi.replan,
      });
      return { checkin, support };
    } catch (caught) {
      setError(caught instanceof Error ? caught : new Error("Request failed"));
      return null;
    } finally {
      setSubmitting(false);
    }
  }, [track]);

  return { submit, isSubmitting, error, clearError: () => setError(null) };
}

/** Resolve one of today's goals (COMPLETED / PARTIAL / MISSED, or back to PENDING). */
export function useSetGoalStatus() {
  const [pending, setPending] = useState<string | null>(null);
  const [error, setError] = useState<Error | null>(null);

  const setStatus = useCallback(async (goalId: string, status: GoalStatus) => {
    setPending(goalId);
    setError(null);
    try {
      await checkinsApi.setGoal(goalId, status);
      invalidatePatientData("checkins");
      invalidatePatientData("reports");
      return true;
    } catch (caught) {
      setError(caught instanceof Error ? caught : new Error("Request failed"));
      return false;
    } finally {
      setPending(null);
    }
  }, []);

  return { setStatus, pendingGoalId: pending, error };
}
