import { AuthLayout } from "@/components/auth/AuthLayout";
import { ChangePasswordScreen } from "@/components/auth/AccountAccessScreens";
import { authMetadata } from "@/lib/server/auth-metadata";
import type { Metadata } from "next";

export async function generateMetadata(): Promise<Metadata> {
  return authMetadata("changePassword");
}

/** Signed out on purpose: no session and no PatientProvider. The temporary password only opens this one step. */
export default function ChangePasswordPage() {
  return (
    <AuthLayout>
      <ChangePasswordScreen />
    </AuthLayout>
  );
}
