import type { Metadata } from "next";
import { AgentJsonLd, faqPageNode } from "@/components/agents/AgentJsonLd";
import { MiraPage } from "@/components/agents/AssistantPages";
import { ROUTES } from "@/lib/config/routes";
import { pageMetadata, softwareApplicationNode } from "@/lib/config/site";
import { agentPagesCopy } from "@/lib/i18n/agents";
import { assistantsCopy } from "@/lib/i18n/assistants";
import { copy } from "@/lib/i18n/config";
import { requestSiteLanguage } from "@/lib/server/request-language";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await requestSiteLanguage();
  const { seo } = agentPagesCopy[lang].mira;
  return pageMetadata({ title: seo.title, description: seo.description, path: ROUTES.mira, lang });
}

export default async function Page() {
  const lang = await requestSiteLanguage();
  const { seo } = agentPagesCopy[lang].mira;
  return (
    <>
      <AgentJsonLd
        path={ROUTES.mira}
        lang={lang}
        name={seo.title}
        description={seo.description}
        crumb={copy[lang].header.agents.items.mira.name}
        extra={[faqPageNode(ROUTES.mira, lang, assistantsCopy[lang].mira.faq), softwareApplicationNode({ path: ROUTES.mira, name: "Mira", description: seo.description })]}
      />
      <MiraPage />
    </>
  );
}
