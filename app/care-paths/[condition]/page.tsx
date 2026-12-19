import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AgentJsonLd } from "@/components/agents/AgentJsonLd";
import { AgentShell } from "@/components/agents/shared";
import { ConditionPage } from "@/components/conditions/ConditionPage";
import { conditionPath } from "@/lib/config/conditions";
import { ORGANIZATION_NODE, SITE, pageMetadata } from "@/lib/config/site";
import { CONDITION_SOURCES, conditionsCopy, isConditionSlug } from "@/lib/i18n/conditions";
import { localizedPath } from "@/lib/i18n/routing";
import { requestSiteLanguage } from "@/lib/server/request-language";

type Props = { params: Promise<{ condition: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { condition } = await params;
  if (!isConditionSlug(condition)) notFound();
  const lang = await requestSiteLanguage();
  return pageMetadata({ ...conditionsCopy[lang].pages[condition].seo, path: conditionPath(condition), lang });
}

/** One condition's page: general information, in full in the server's HTML. */
export default async function Page({ params }: Props) {
  const { condition } = await params;
  if (!isConditionSlug(condition)) notFound();
  const lang = await requestSiteLanguage();
  const { ui, pages } = conditionsCopy[lang];
  const copy = pages[condition];
  const path = conditionPath(condition);
  const url = `${SITE.url}${localizedPath(path, lang)}`;
  const sources = CONDITION_SOURCES[condition];

  // These nodes repeat what is on screen, so search engines read the same facts as people.
  const faqNode = {
    "@type": "FAQPage",
    "@id": `${url}#faq`,
    inLanguage: lang,
    mainEntity: copy.faq.map(({ question, answer }) => ({ "@type": "Question", name: question, acceptedAnswer: { "@type": "Answer", text: answer } })),
  };
  const conditionNode = {
    "@type": "MedicalCondition",
    "@id": `${url}#condition`,
    name: copy.name,
    description: copy.what,
    signOrSymptom: copy.signs.map((name) => ({ "@type": "MedicalSymptom", name })),
  };
  const medicalNode = {
    "@type": "MedicalWebPage",
    "@id": `${url}#medical`,
    url,
    name: copy.seo.title,
    inLanguage: lang,
    about: { "@id": conditionNode["@id"] },
    publisher: { "@id": ORGANIZATION_NODE["@id"] },
    citation: sources.map((source) => source.url),
  };

  return (
    <>
      <AgentJsonLd path={path} lang={lang} name={copy.seo.title} description={copy.seo.description} crumb={copy.name} extra={[medicalNode, conditionNode, faqNode]} />
      <AgentShell>
        <ConditionPage slug={condition} copy={copy} ui={ui} sources={sources} />
      </AgentShell>
    </>
  );
}
