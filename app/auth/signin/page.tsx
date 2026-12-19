import { AuthLayout, AuthLoading } from "@/components/auth/AuthLayout";
import { AuthScreen } from "@/components/auth/AuthScreen";
import { authMetadata } from "@/lib/server/auth-metadata";
import { LEGACY_SESSION_HINT_COOKIE, SESSION_HINT_COOKIE } from "@/lib/server/session-cookie";
import { cookies } from "next/headers";
import type { Metadata } from "next";
import { Suspense } from "react";

export async function generateMetadata(): Promise<Metadata> {
  return authMetadata("signIn");
}

export default async function SignInPage() {
  // Without a session hint the form is in the server HTML at once; only a likely signed-in visitor waits for the check.
  const jar = await cookies();
  const sessionHinted = jar.has(SESSION_HINT_COOKIE) || jar.has(LEGACY_SESSION_HINT_COOKIE);
  return (
    <AuthLayout>
      <Suspense fallback={<AuthLoading />}>
        <AuthScreen mode="signin" sessionHinted={sessionHinted} />
      </Suspense>
    </AuthLayout>
  );
}
