import { BRAND } from "@/lib/config/brand";
import { serializeJsonLd } from "@/lib/config/json-ld";
import { EMERGENCY_LINES } from "@/config/emergency";
import { ORGANIZATION_NODE, SITE, SITEMAP_ROUTES, SITE_MODIFIED, WEBSITE_NODE } from "@/lib/config/site";
import type { SiteLang } from "@/lib/i18n/config";
import { localizedPath } from "@/lib/i18n/routing";

type AgentJsonLdProps = {
  path: string;
  /** Language of this response: the page URL and inLanguage follow it. */
  lang?: SiteLang;
  name: string;
  description: string;
  /** Page-specific schema.org nodes (SoftwareApplication, FAQPage…) added to the graph; they must match what the page shows. */
  extra?: ReadonlyArray<Record<string, unknown>>;
  /** Breadcrumb label when it is shorter than the page title. */
  crumb?: string;
};

/** The questions a page shows, as structured data. `{tn}` becomes the emergency number the page links to. */
export function faqPageNode(path: string, lang: SiteLang, items: readonly (readonly [question: string, answer: string])[]) {
  const number = EMERGENCY_LINES.find((line) => line.id === "tn-samu")?.display ?? "";
  return {
    "@type": "FAQPage",
    "@id": `${SITE.url}${localizedPath(path, lang)}#faq`,
    inLanguage: lang,
    mainEntity: items.map(([name, text]) => ({ "@type": "Question", name, acceptedAnswer: { "@type": "Answer", text: text.replace("{tn}", number) } })),
  };
}

/**
 * Structured data for a public page (agent, trust, support): the page itself, inside the site and the organisation,
 * with a breadcrumb back to the home page.
 */
export function AgentJsonLd({ path, lang = "en", name, description, extra = [], crumb = name }: AgentJsonLdProps) {
  const url = `${SITE.url}${localizedPath(path, lang)}`;
  const crumbs = [
    { name: BRAND.name, item: `${SITE.url}${localizedPath("/", lang)}` },
    { name: crumb, item: url },
  ];
  const data = {
    "@context": "https://schema.org",
    "@graph": [
      ORGANIZATION_NODE,
      WEBSITE_NODE,
      {
        "@type": "WebPage",
        "@id": `${url}#webpage`,
        url,
        name: `${name} | ${BRAND.name}`,
        description,
        inLanguage: lang,
        dateModified: SITEMAP_ROUTES.find((route) => route.path === path)?.modified ?? SITE_MODIFIED,
        isPartOf: { "@id": WEBSITE_NODE["@id"] },
        breadcrumb: { "@id": `${url}#breadcrumb` },
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${url}#breadcrumb`,
        itemListElement: crumbs.map((crumb, index) => ({ "@type": "ListItem", position: index + 1, name: crumb.name, item: crumb.item })),
      },
      ...extra,
    ],
  };

  return (
    <script
      type="application/ld+json"
      // Static, server-built object: nothing user-controlled is serialised.
      dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }}
    />
  );
}
