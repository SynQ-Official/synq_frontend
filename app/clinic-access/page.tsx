import type { Metadata } from "next";
import { ClinicAccessScreen } from "@/components/access/ClinicAccessScreen";
import { AgentJsonLd } from "@/components/agents/AgentJsonLd";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { ROUTES } from "@/lib/config/routes";
import { pageMetadata } from "@/lib/config/site";
import { accessCopy } from "@/lib/i18n/access";
import { requestSiteLanguage } from "@/lib/server/request-language";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await requestSiteLanguage();
  const copy = accessCopy[lang].clinic;
  return pageMetadata({ title: copy.seoTitle, description: copy.seoDescription, path: ROUTES.clinicAccess, lang });
}

/** "Request clinic access": the form clinics and clinicians send to the SynQ team. */
export default async function ClinicAccessPage() {
  const lang = await requestSiteLanguage();
  const copy = accessCopy[lang].clinic;
  return (
    <>
      <AgentJsonLd path={ROUTES.clinicAccess} lang={lang} name={copy.seoTitle} description={copy.seoDescription} />
      <AuthLayout audience="clinic">
        <ClinicAccessScreen />
      </AuthLayout>
    </>
  );
}
