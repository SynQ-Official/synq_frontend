"use client";

import { Suspense } from "react";
import { AudioProvider } from "@/contexts/AudioContext";
import { CrisisHost } from "@/components/patient/safety/CrisisHost";
import { DiagnosticPageClient } from "./DiagnosticPageClient";
import { OrientationSkeleton } from "./OrientationSkeleton";

/**
 * /orientation — Mira's guided conversation. Search params resolve inside Suspense. This page is outside the patient
 * shell (no PatientProvider), so Crisis Mode is mounted here: a Mira crisis opens it on this page.
 */
export function OrientationPage() {
  return (
    <AudioProvider>
      <CrisisHost />
      <Suspense fallback={<OrientationSkeleton />}>
        <DiagnosticPageClient />
      </Suspense>
    </AudioProvider>
  );
}
