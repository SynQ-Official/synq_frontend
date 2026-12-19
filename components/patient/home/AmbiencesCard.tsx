"use client";

import Link from "next/link";
import { Headphones } from "lucide-react";
import { GlassCard } from "@/components/patient/ui/primitives";
import { Button } from "@/components/ui/button";
import { useAmbiences } from "@/hooks/patient/useAmbiences";
import { usePatientCopy } from "@/hooks/usePatientCopy";

/**
 * A way into the comfort sounds from home (small screens have no rail). It renders nothing until the server says there
 * are sounds for this patient: never for the psychosis track before the clinician has switched them on.
 */
export function AmbiencesCard() {
  const copy = usePatientCopy().ambiences;
  const { ambiences, available } = useAmbiences();
  if (!ambiences || !available) return null;

  return (
    <GlassCard className="flex items-center gap-3">
      <Headphones className="size-6 shrink-0 text-teal-600" strokeWidth={1.5} aria-hidden />
      <div className="min-w-0 flex-1">
        <h2 className="text-base text-ink">{copy.title[ambiences.track]}</h2>
        <p className="mt-0.5 text-[0.8125rem] leading-snug text-ink-soft">{copy.subtitle[ambiences.track]}</p>
      </div>
      <Button asChild variant="outline" size="sm" className="min-h-11 shrink-0 rounded-full px-4">
        <Link href="/dashboard/ambiances">{copy.open}</Link>
      </Button>
    </GlassCard>
  );
}
