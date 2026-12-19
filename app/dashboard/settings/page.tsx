"use client";

import { DataSection, PrivacySection, ProfileSection, ReminderSection, SessionSection, TrustedContactSection, TwoFactorSection } from "@/components/patient/settings/SettingsSections";
import { PageIntro } from "@/components/patient/ui/primitives";
import { usePatientCopy } from "@/hooks/usePatientCopy";

export default function SettingsPage() {
  const copy = usePatientCopy();
  return (
    <div className="lm-rise">
      <PageIntro form="shelter" title={copy.settings.title} subtitle={copy.settings.subtitle} />
      <div className="grid items-start gap-5 xl:grid-cols-2">
        <div className="space-y-5">
          <ProfileSection />
          <TrustedContactSection />
          <ReminderSection />
          <TwoFactorSection />
          <SessionSection />
        </div>
        <div className="space-y-5">
          <PrivacySection />
          <DataSection />
        </div>
      </div>
    </div>
  );
}
