import { AuthLayout } from "@/components/auth/AuthLayout";
import { ResetPasswordScreen } from "@/components/auth/PasswordResetScreens";
import { isResetLinkUsable } from "@/lib/api/password-reset";
import { authMetadata } from "@/lib/server/auth-metadata";
import type { Metadata } from "next";

export async function generateMetadata(): Promise<Metadata> {
  return {
    ...(await authMetadata("resetPassword")),
    // The link carries a one-time secret: it must never leave in a Referer header.
    referrer: "no-referrer",
  };
}

/** Signed out on purpose: no session, no PatientProvider. The link is checked once, on the server, before anything renders. */
export default async function ResetPasswordPage({ searchParams }: { searchParams: Promise<{ token?: string | string[] }> }) {
  const raw = (await searchParams).token;
  const token = typeof raw === "string" && /^[A-Za-z0-9_-]{43}$/.test(raw) ? raw : null;
  const usable = token ? await isResetLinkUsable(token, "patient") : false;
  return (
    <AuthLayout>
      <ResetPasswordScreen token={usable ? token : null} audience="patient" />
    </AuthLayout>
  );
}
