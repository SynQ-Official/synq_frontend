import { AuthLayout } from "@/components/auth/AuthLayout";
import { ForgotPasswordScreen } from "@/components/auth/PasswordResetScreens";
import { authMetadata } from "@/lib/server/auth-metadata";
import type { Metadata } from "next";

export async function generateMetadata(): Promise<Metadata> {
  return authMetadata("forgotPassword");
}

export default function ForgotPasswordPage() {
  return (
    <AuthLayout>
      <ForgotPasswordScreen />
    </AuthLayout>
  );
}
