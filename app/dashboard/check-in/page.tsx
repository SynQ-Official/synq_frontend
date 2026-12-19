"use client";

import { CheckinFlow } from "@/components/patient/checkin/CheckinFlow";
import { PageIntro } from "@/components/patient/ui/primitives";
import { usePatientCopy } from "@/hooks/usePatientCopy";

export default function CheckinPage() {
  const copy = usePatientCopy();
  return (
    <div className="lm-rise">
      <PageIntro form="stream" title={copy.checkin.title} subtitle={copy.checkin.subtitle} />
      <CheckinFlow />
    </div>
  );
}
