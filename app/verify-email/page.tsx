import { AuthLayout } from "@/components/auth/AuthLayout";
import { VerifyEmailScreen } from "@/components/auth/VerifyEmailScreen";
import { authMetadata } from "@/lib/server/auth-metadata";
import type { Metadata } from "next";

export async function generateMetadata(): Promise<Metadata> {
  return {
    ...(await authMetadata("verifyEmail")),
    // The link carries a one-time secret: it must never leave in a Referer header.
    referrer: "no-referrer",
  };
}

/** Public on purpose: the token in the link is the proof, so no session is needed to confirm the address. */
export default function VerifyEmailPage() {
  return (
    <AuthLayout>
      <VerifyEmailScreen audience="patient" />
    </AuthLayout>
  );
}
