import { AuthLayout, AuthLoading } from "@/components/auth/AuthLayout";
import { AuthScreen } from "@/components/auth/AuthScreen";
import { ROUTES } from "@/lib/config/routes";
import { pageMetadata } from "@/lib/config/site";
import { LEGACY_SESSION_HINT_COOKIE, SESSION_HINT_COOKIE } from "@/lib/server/session-cookie";
import { cookies } from "next/headers";
import type { Metadata } from "next";
import { Suspense } from "react";

export const metadata: Metadata = pageMetadata({
  title: "Create your account",
  description: "Create your SynQ account to follow your mood, energy, focus and sleep day by day, privately.",
  path: ROUTES.signUp,
  noindex: true,
});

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
