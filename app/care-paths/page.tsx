import type { Metadata } from "next";
import { AgentJsonLd } from "@/components/agents/AgentJsonLd";
import { TracksPage } from "@/components/tracks/TracksPage";
import { ROUTES } from "@/lib/config/routes";
import { SITE, pageMetadata } from "@/lib/config/site";
import { CONDITION_TRACK, CONDITION_SLUGS } from "@/lib/i18n/conditions";
import { localizedPath } from "@/lib/i18n/routing";
import { tracksCopy } from "@/lib/i18n/tracks";
import { requestSiteLanguage } from "@/lib/server/request-language";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await requestSiteLanguage();
  const { seo } = tracksCopy[lang];
  return pageMetadata({ title: seo.title, description: seo.description, path: ROUTES.tracks, lang });
}

export default async function Page() {
  const lang = await requestSiteLanguage();
  const { seo, explorer } = tracksCopy[lang];
  const medicalNode = {
    "@type": "MedicalWebPage",
    "@id": `${SITE.url}${localizedPath(ROUTES.tracks, lang)}#medical`,
    url: `${SITE.url}${localizedPath(ROUTES.tracks, lang)}`,
    inLanguage: lang,
    about: CONDITION_SLUGS.map((slug) => ({ "@type": "MedicalCondition", name: explorer.tracks[CONDITION_TRACK[slug]].tab })),
  };
  return (
    <>
      <AgentJsonLd path={ROUTES.tracks} lang={lang} name={seo.title} description={seo.description} extra={[medicalNode]} />
      <TracksPage />
    </>
  );
}
