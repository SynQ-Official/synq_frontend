import type { Metadata } from "next";
import { serializeJsonLd } from "@/lib/config/json-ld";
import { ORGANIZATION_NODE, WEBSITE_NODE, homeMetadata } from "@/lib/config/site";
import { HomeExperience } from "@/components/home/HomeExperience";
import { requestSiteLanguage } from "@/lib/server/request-language";

export async function generateMetadata(): Promise<Metadata> {
  return homeMetadata(await requestSiteLanguage());
}

export default async function Page() {
  const structuredData = { "@context": "https://schema.org", "@graph": [ORGANIZATION_NODE, WEBSITE_NODE] };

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
