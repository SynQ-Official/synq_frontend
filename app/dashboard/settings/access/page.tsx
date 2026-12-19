"use client";

import { LocaleLink as Link } from "@/components/shared/LocaleLink";
import { AccessHistory } from "@/components/patient/settings/AccessHistory";
import { PageIntro } from "@/components/patient/ui/primitives";
import { usePatientCopy } from "@/hooks/usePatientCopy";

export default function AccessHistoryPage() {
  const copy = usePatientCopy();
  const s = copy.settings.access;
  return (
    <div className="lm-rise">
      <PageIntro form="shelter" title={s.title} subtitle={s.subtitle} />
      <div className="max-w-3xl space-y-5">
        <Link href="/dashboard/settings" className="inline-flex min-h-10 items-center rounded-md text-sm font-medium text-teal-700 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-500">{s.back}</Link>
        <AccessHistory />
      </div>
    </div>
  );
}
