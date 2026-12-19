import type { Metadata } from "next";
import { Suspense } from "react";
import { AgentJsonLd } from "@/components/agents/AgentJsonLd";
import { AuthLayout, AuthLoading } from "@/components/auth/AuthLayout";
import { FamilyAuth } from "@/components/family/FamilyAuth";
import { ROUTES } from "@/lib/config/routes";
import { pageMetadata } from "@/lib/config/site";
import type { SiteLang } from "@/lib/i18n/config";
import { requestSiteLanguage } from "@/lib/server/request-language";

const SEO: Record<SiteLang, { title: string; description: string }> = {
  en: {
    title: "Parent account: support your child with their clinician",
    description: "Create a SynQ Family parent account, then ask to link your child. Their clinician approves the link and decides what you can see before anything opens.",
  },
  ar: {
    title: "حساب ولي الأمر: ادعم طفلك مع مختصه",
    description: "أنشئ حساب ولي أمر في SynQ Family ثم اطلب ربط طفلك. يوافق مختصه على الربط ويحدد ما يمكنك رؤيته قبل أن يُفتح أي شيء.",
  },
  fr: {
    title: "Compte parent : accompagnez votre enfant avec son clinicien",
    description: "Créez un compte parent SynQ Famille, puis demandez à relier votre enfant. Son clinicien approuve le lien et décide de ce que vous pouvez voir avant que quoi que ce soit s'ouvre.",
  },
};

/** The one public page of the parent portal: indexable, unlike the signed-in /family area (noindex in its layout). */
export async function generateMetadata(): Promise<Metadata> {
  const lang = await requestSiteLanguage();
  return pageMetadata({ ...SEO[lang], path: ROUTES.familyRegister, lang });
}

/** Parent registration, in the same shell as the patient sign-in, with a panel that explains the approval path. */
export default async function FamilyRegisterPage() {
  const lang = await requestSiteLanguage();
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
