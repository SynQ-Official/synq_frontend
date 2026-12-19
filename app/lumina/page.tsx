import type { Metadata } from "next";
import { AgentJsonLd, faqPageNode } from "@/components/agents/AgentJsonLd";
import { LuminaPage } from "@/components/agents/AssistantPages";
import { ROUTES } from "@/lib/config/routes";
import { pageMetadata, softwareApplicationNode } from "@/lib/config/site";
import { agentPagesCopy } from "@/lib/i18n/agents";
import { assistantsCopy } from "@/lib/i18n/assistants";
import { copy } from "@/lib/i18n/config";
import { requestSiteLanguage } from "@/lib/server/request-language";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await requestSiteLanguage();
  const { seo } = agentPagesCopy[lang].lumina;
  return pageMetadata({ title: seo.title, description: seo.description, path: ROUTES.lumina, lang });
}

export default async function Page() {
  const lang = await requestSiteLanguage();
  const { seo } = agentPagesCopy[lang].lumina;
  return (
    <>
      <AgentJsonLd
        path={ROUTES.lumina}
        lang={lang}
        name={seo.title}
        description={seo.description}
        crumb={copy[lang].header.agents.items.lumina.name}
        extra={[faqPageNode(ROUTES.lumina, lang, assistantsCopy[lang].lumina.faq), softwareApplicationNode({ path: ROUTES.lumina, name: "Lumina", description: seo.description })]}
      />
      <LuminaPage />
    </>
  );
}
