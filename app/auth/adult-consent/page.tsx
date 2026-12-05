import { AuthLayout } from "@/components/auth/AuthLayout";
import { AdultConsentScreen } from "@/components/auth/AccountAccessScreens";
import { authMetadata } from "@/lib/server/auth-metadata";
import type { Metadata } from "next";

export async function generateMetadata(): Promise<Metadata> {
  return authMetadata("adultConsent");
}

/** Signed out on purpose: no session and no PatientProvider. The adult-consent token only opens this one step. */
export default function AdultConsentPage() {
  return (
    <AuthLayout>
      <AdultConsentScreen />
    </AuthLayout>
  );
}
