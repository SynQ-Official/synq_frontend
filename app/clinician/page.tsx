import type { Metadata } from "next";
import { AgentJsonLd, faqPageNode } from "@/components/agents/AgentJsonLd";
import { ClinicianPage } from "@/components/agents/AssistantPages";
import { ROUTES } from "@/lib/config/routes";
import { pageMetadata } from "@/lib/config/site";
import { agentPagesCopy } from "@/lib/i18n/agents";
import { assistantsCopy } from "@/lib/i18n/assistants";
import { copy } from "@/lib/i18n/config";
import { requestSiteLanguage } from "@/lib/server/request-language";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await requestSiteLanguage();
  const { seo } = agentPagesCopy[lang].psy;
  return pageMetadata({ title: seo.title, description: seo.description, path: ROUTES.psy, lang });
}

export default async function Page() {
  const lang = await requestSiteLanguage();
  const { seo } = agentPagesCopy[lang].psy;
  return (
    <>
      <AgentJsonLd path={ROUTES.psy} lang={lang} name={seo.title} description={seo.description} crumb={copy[lang].header.agents.items.psy.name} extra={[faqPageNode(ROUTES.psy, lang, assistantsCopy[lang].psy.faq)]} />
      <ClinicianPage />
    </>
  );
}
