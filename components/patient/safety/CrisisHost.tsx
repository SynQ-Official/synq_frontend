"use client";

import { useSyncExternalStore } from "react";
import { CrisisModeScreen } from "@/components/patient/safety/CrisisModeScreen";
import { closeCrisis, getCrisis, subscribeCrisis } from "@/lib/patient/crisis-store";

/**
 * Mounted once in the patient shell. Any save or read that reports a crisis (lib/api/patient.ts) opens Crisis Mode here,
 * so it survives a slow save, a route change or a form that unmounts.
 */
export function CrisisHost() {
  const crisis = useSyncExternalStore(subscribeCrisis, getCrisis, () => null);
  if (crisis?.surface !== "patient") return null;
  return <CrisisModeScreen resources={crisis.resources} opener={crisis.opener} onClose={closeCrisis} />;
}
