import type { Metadata } from "next";
import { AgentJsonLd } from "@/components/agents/AgentJsonLd";
import { AboutPage } from "@/components/about/AboutPage";
import { ROUTES } from "@/lib/config/routes";
import { pageMetadata } from "@/lib/config/site";
import { aboutCopy } from "@/lib/i18n/about";
import { requestSiteLanguage } from "@/lib/server/request-language";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await requestSiteLanguage();
  const { seoTitle, seoDescription } = aboutCopy[lang];
  return pageMetadata({ title: seoTitle, description: seoDescription, path: ROUTES.about, lang });
}

/** /about: the people behind SynQ, with a verifiable LinkedIn profile each, and the principles the product keeps. */
export default async function Page() {
  const lang = await requestSiteLanguage();
  const { seoTitle, seoDescription } = aboutCopy[lang];
  return (
    <>
      <AgentJsonLd path={ROUTES.about} lang={lang} name={seoTitle} description={seoDescription} />
      <AboutPage />
    </>
  );
}
