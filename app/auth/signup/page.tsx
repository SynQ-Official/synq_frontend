import { AuthLayout, AuthLoading } from "@/components/auth/AuthLayout";
import { AuthScreen } from "@/components/auth/AuthScreen";
import { authMetadata } from "@/lib/server/auth-metadata";
import { LEGACY_SESSION_HINT_COOKIE, SESSION_HINT_COOKIE } from "@/lib/server/session-cookie";
import { cookies } from "next/headers";
import type { Metadata } from "next";
import { Suspense } from "react";

export async function generateMetadata(): Promise<Metadata> {
  return authMetadata("signUp");
}

export default async function SignUpPage() {
  // A visitor with a session hint may be signed in already: the form waits for the check. Everyone else gets the form at once.
  const jar = await cookies();
  const sessionHinted = jar.has(SESSION_HINT_COOKIE) || jar.has(LEGACY_SESSION_HINT_COOKIE);
  return (
    <AuthLayout>
      <Suspense fallback={<AuthLoading />}>
        <AuthScreen mode="signup" sessionHinted={sessionHinted} />
      </Suspense>
    </AuthLayout>
  );
}
