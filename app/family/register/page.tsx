import type { Metadata } from "next";
import { Suspense } from "react";
import { AgentJsonLd } from "@/components/agents/AgentJsonLd";
import { AuthLayout, AuthLoading } from "@/components/auth/AuthLayout";
import { FamilyAuth } from "@/components/family/FamilyAuth";
import { ROUTES } from "@/lib/config/routes";
import { pageMetadata } from "@/lib/config/site";
import type { Lang } from "@/lib/i18n/config";
import { requestLanguage } from "@/lib/server/request-language";

const SEO: Record<Lang, { title: string; description: string }> = {
  en: {
    title: "Parent account: support your child with their clinician",
    description: "Create a SynQ Family parent account, then ask to link your child. Their clinician approves the link and decides what you can see before anything opens.",
  },
  ar: {
    title: "حساب ولي الأمر: ادعم طفلك مع مختصه",
    description: "أنشئ حساب ولي أمر في SynQ Family ثم اطلب ربط طفلك. يوافق مختصه على الربط ويحدد ما يمكنك رؤيته قبل أن يُفتح أي شيء.",
  },
};

/** The one public page of the parent portal: indexable, unlike the signed-in /family area (noindex in its layout). */
export async function generateMetadata(): Promise<Metadata> {
  const lang = await requestLanguage();
  return pageMetadata({ ...SEO[lang], path: ROUTES.familyRegister, lang });
}

/** Parent registration, in the same shell as the patient sign-in, with a panel that explains the approval path. */
export default async function FamilyRegisterPage() {
  const lang = await requestLanguage();
  const { title, description } = SEO[lang];
  return (
    <>
      <AgentJsonLd path={ROUTES.familyRegister} lang={lang} name={title} description={description} />
      <AuthLayout audience="parent">
        <Suspense fallback={<AuthLoading />}>
          <FamilyAuth />
        </Suspense>
      </AuthLayout>
    </>
  );
}
