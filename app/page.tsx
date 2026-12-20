import type { Metadata } from "next";
import { faqPageNode } from "@/components/agents/AgentJsonLd";
import { BRAND } from "@/lib/config/brand";
import { FILMS, FILMS_UPLOADED } from "@/lib/config/films";
import { serializeJsonLd } from "@/lib/config/json-ld";
import { ORGANIZATION_NODE, SITE, WEBSITE_NODE, homeMetadata } from "@/lib/config/site";
import { homeSpacesCopy } from "@/lib/i18n/homeSpaces";
import { homeStoryCopy } from "@/lib/i18n/homeStory";
import { HomeExperience } from "@/components/home/HomeExperience";
import { requestSiteLanguage } from "@/lib/server/request-language";

export async function generateMetadata(): Promise<Metadata> {
  return homeMetadata(await requestSiteLanguage());
}

export default async function Page() {
  const lang = await requestSiteLanguage();
  // The FAQ and the films below are the ones the home page shows, from the same copy, so markup and page cannot drift.
  const videos = FILMS.map((film, index) => {
    const { title, line } = homeStoryCopy[lang].what.films[index];
    return {
      "@type": "VideoObject",
      "@id": `${SITE.url}${film.src}#video`,
      name: `${BRAND.name}: ${title}`,
      description: line,
      thumbnailUrl: `${SITE.url}${film.poster}`,
      contentUrl: `${SITE.url}${film.src}`,
      uploadDate: FILMS_UPLOADED,
      duration: `PT${film.seconds}S`,
      inLanguage: lang,
    };
  });
  const structuredData = { "@context": "https://schema.org", "@graph": [ORGANIZATION_NODE, WEBSITE_NODE, faqPageNode("/", lang, homeSpacesCopy[lang].faq.items), ...videos] };

  return (
    <>
      <script
        type="application/ld+json"
        // Static, server-built object: nothing user-controlled is serialised.
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(structuredData) }}
      />
      <HomeExperience />
    </>
  );
}
