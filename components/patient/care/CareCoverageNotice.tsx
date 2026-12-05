"use client";

import { CareCoverageBanner } from "@/components/shared/CareCoverageBanner";
import { useLanguage } from "@/contexts/LanguageContext";
import { useCareCoverage } from "@/hooks/patient/useCare";

/** The safety net while the clinician is away: on the home and the care page. Shows nothing when nobody is away or the read fails. */
export function CareCoverageNotice() {
  const { language } = useLanguage();
  const coverage = useCareCoverage();
  return <CareCoverageBanner coverage={coverage.data} language={language} />;
}
