"use client";

import { useCallback, useRef, useState } from "react";
import { ApiError } from "@/lib/api/client";
import { careApi, checkinsApi, sparkApi, type CheckinInput, type CheckinSchedule, type CheckinScheduleInput } from "@/lib/api/patient";
import type { Checkin, DailyReport, GoalStatus, MedicationIntake } from "@/lib/api/patient-types";
import { saveCheckinThenSpark } from "@/lib/patient/checkin-spark";
import { intakesOn } from "@/lib/patient/checkin-repeat";
import { addDaysLocal, localDay } from "@/lib/patient/format";
import type { SupportAnswer } from "@/lib/patient/support";
import { usePatient } from "@/hooks/patient/usePatient";
import { invalidatePatientData, usePatientResource } from "@/hooks/usePatientResource";
import { createSubmitGate } from "@/lib/forms/outcome";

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

/** The last `days` check-ins, oldest first. */
export function useCheckinHistory(days = 30) {
  const to = new Date();
  const from = new Date();
  from.setDate(to.getDate() - (days - 1));
  const range = { from: localDay(from), to: localDay(to) };
  return usePatientResource<Checkin[]>(`checkins:list:${range.from}:${range.to}`, async (signal) => (await checkinsApi.list(range, signal)).data);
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

  const gate = useRef(createSubmitGate());
  const attempt = useCallback(async (save: () => Promise<{ checkin: Checkin; support: SupportAnswer | null }>) => {
    // One check-in request at a time: a second tap or Enter before the button disables must not send it twice.
    if (!gate.current.enter()) return null;
    setSubmitting(true);
    setError(null);
    try {
      return await save();
    } catch (caught) {
      setError(caught instanceof Error ? caught : new Error("Request failed"));
      return null;
    } finally {
      gate.current.leave();
      setSubmitting(false);
    }
  }, []);

  const submit = useCallback((input: CheckinInput) => attempt(async () => {
    const { checkin, support } = await saveCheckinThenSpark({ ...input, date: localDay() }, track, {
      create: checkinsApi.create,
      invalidate: invalidatePatientData,
      replan: sparkApi.replan,
    });
    return { checkin, support };
  }), [attempt, track]);

  /** "Same as yesterday": the server copies yesterday's four values. Goals and medication are never copied. */
  const repeatYesterday = useCallback(() => attempt(async () => {
    const { checkin, support } = await saveCheckinThenSpark({ date: localDay() }, track, {
      create: ({ date }) => checkinsApi.repeatYesterday(date),
      invalidate: invalidatePatientData,
      replan: sparkApi.replan,
    });
    return { checkin, support };
  }), [attempt, track]);

  return { submit, repeatYesterday, isSubmitting, error, clearError: () => setError(null) };
}

/**
 * Today's dose logs. The API reads UTC days, so yesterday..tomorrow is read and kept to the local day. Under "care:intakes",
 * so a logged dose refreshes it.
 */
export function useTodayDoses() {
  const day = localDay();
  return usePatientResource<MedicationIntake[]>(`care:intakes:today:${day}`, async (signal) => {
    const range = { from: localDay(addDaysLocal(new Date(), -1)), to: localDay(addDaysLocal(new Date(), 1)) };
    return intakesOn((await careApi.intakes(range, signal)).data, day);
  }, { staleMs: 15_000 });
}

/**
 * Today's status beyond the check-in: whether "Same as yesterday" is offered (the server's rule), and the day of the last
 * earlier check-in (null when first-ever, undefined when unknown). Under "checkins", so a saved check-in refreshes it.
 */
export function useTodayStatus() {
  const day = localDay();
  return usePatientResource<{ canRepeatYesterday: boolean; lastCheckinDate: string | null | undefined }>(`checkins:status:${day}`, async (signal) => {
    const status = await checkinsApi.today(day, signal);
    return { canRepeatYesterday: status.canRepeatYesterday === true, lastCheckinDate: status.lastCheckinDate };
  });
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
