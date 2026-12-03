import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AgentJsonLd } from "@/components/agents/AgentJsonLd";
import { BODY, BODY_SM, DISPLAY_M, DISPLAY_S } from "@/components/home/typography";
import { MinimalFooter } from "@/components/layout/MinimalFooter";
import { SiteHeader } from "@/components/layout/site-header";
import { ROUTES } from "@/lib/config/routes";
import { SITE, pageMetadata } from "@/lib/config/site";
import { CONDITION_SLUGS, CONDITION_SOURCES, CONDITION_TRACK, conditionsCopy, isConditionSlug } from "@/lib/i18n/conditions";
import { LANGS } from "@/lib/i18n/config";
import { localizedPath } from "@/lib/i18n/routing";
import { tracksCopy } from "@/lib/i18n/tracks";
import { requestLanguage } from "@/lib/server/request-language";
import { cn } from "@/lib/utils";

type Props = { params: Promise<{ condition: string }> };

const LINK = "inline-flex min-h-11 items-center rounded-md text-base text-teal-700 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-500";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { condition } = await params;
  if (!isConditionSlug(condition)) notFound();
  const lang = await requestLanguage();
  const { seo } = conditionsCopy[lang].pages[condition];
  return pageMetadata({ title: seo.title, description: seo.description, path: `${ROUTES.tracks}/${condition}`, lang });
}

/** One condition's page: general information, server-rendered in full (no tabs or collapsed answers). */
export default async function ConditionPage({ params }: Props) {
  const { condition } = await params;
  if (!isConditionSlug(condition)) notFound();
  const lang = await requestLanguage();
  const { ui, pages } = conditionsCopy[lang];
  const copy = pages[condition];
  const { hero, explorer } = tracksCopy[lang];
  const track = explorer.tracks[CONDITION_TRACK[condition]];
  const dir = LANGS.find((item) => item.code === lang)!.dir;
  const path = `${ROUTES.tracks}/${condition}`;
  const url = `${SITE.url}${localizedPath(path, lang)}`;
  const others = CONDITION_SLUGS.filter((slug) => slug !== condition);

  // The FAQ and the medical page nodes repeat what is on screen, so search engines read the same facts.
  const faqNode = {
    "@type": "FAQPage",
    "@id": `${url}#faq`,
    inLanguage: lang,
    mainEntity: copy.faq.map(({ question, answer }) => ({ "@type": "Question", name: question, acceptedAnswer: { "@type": "Answer", text: answer } })),
  };
  const medicalNode = {
    "@type": "MedicalWebPage",
    "@id": `${url}#medical`,
    url,
    inLanguage: lang,
    about: { "@type": "MedicalCondition", name: track.tab },
    citation: CONDITION_SOURCES[condition].map((source) => source.url),
  };

  return (
    <div dir={dir} className="flex min-h-dvh flex-col bg-canvas text-ink">
      <AgentJsonLd
        path={path}
        lang={lang}
        name={copy.seo.title}
        description={copy.seo.description}
        parent={{ name: hero.eyebrow, path: ROUTES.tracks }}
        extra={[faqNode, medicalNode]}
      />
      <SiteHeader variant="public" />
      <main className="page-container flex-1 pb-16 pt-8 sm:pt-12">
        <article className="mx-auto max-w-3xl">
          <nav aria-label={ui.allPaths}>
            <Link href={localizedPath(ROUTES.tracks, lang)} className={LINK}>
              {ui.allPaths}
            </Link>
          </nav>
          <h1 className={cn(DISPLAY_M, "mt-6 text-balance text-ink")}>{copy.title}</h1>
          <p className={cn(BODY, "mt-6")}>{track.what}</p>

          <section aria-labelledby="signs-title" className="mt-12">
            <h2 id="signs-title" className={cn(DISPLAY_M, "text-ink")}>{track.signsTitle}</h2>
            <ul className="mt-5 list-disc space-y-2 ps-6">
              {track.signs.map((sign) => (
                <li key={sign} className={BODY_SM}>{sign}</li>
              ))}
            </ul>
          </section>

          {copy.sections.map((section, index) => (
            <section key={section.title} aria-labelledby={`section-${index}`} className="mt-12">
              <h2 id={`section-${index}`} className={cn(DISPLAY_M, "text-ink")}>{section.title}</h2>
              <p className={cn(BODY, "mt-5")}>{section.body}</p>
            </section>
          ))}

          <section aria-labelledby="leans-title" className="mt-12">
            <h2 id="leans-title" className={cn(DISPLAY_M, "text-ink")}>{track.leansTitle}</h2>
            <ul className="mt-5 space-y-4">
              {track.leans.map((lean) => (
                <li key={lean.name} className={BODY_SM}>
                  <span className="block font-medium text-ink">{lean.name}</span>
                  {lean.body}
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="faq-title" className="mt-12">
            <h2 id="faq-title" className={cn(DISPLAY_M, "text-ink")}>{ui.faqTitle}</h2>
            <div className="mt-6 space-y-8">
              {copy.faq.map(({ question, answer }) => (
                <div key={question}>
                  <h3 className={cn(DISPLAY_S, "text-ink")}>{question}</h3>
                  <p className={cn(BODY_SM, "mt-2")}>{answer}</p>
                </div>
              ))}
            </div>
          </section>

          <section aria-labelledby="sources-title" className="mt-12">
            <h2 id="sources-title" className={cn(DISPLAY_M, "text-ink")}>{ui.sourcesTitle}</h2>
            <ul className="mt-5 space-y-2">
              {CONDITION_SOURCES[condition].map((source) => (
                <li key={source.url}>
                  <a href={source.url} target="_blank" rel="noopener noreferrer" dir="ltr" lang="en" className={LINK}>
                    {source.label}
                  </a>
                </li>
              ))}
            </ul>
          </section>

          <p className={cn(BODY_SM, "mt-12 rounded-panel border border-line bg-white p-5")}>{ui.disclaimer}</p>

          <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2">
            <Link href={localizedPath(ROUTES.mira, lang)} className={LINK}>
              {ui.mira}
            </Link>
            <Link href={localizedPath(ROUTES.help, lang)} className={LINK}>
              {ui.help}
            </Link>
          </div>

          <section aria-labelledby="others-title" className="mt-12 border-t border-line pt-10">
            <h2 id="others-title" className={cn(DISPLAY_S, "text-ink")}>{ui.others}</h2>
            <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2">
              {others.map((slug) => (
                <li key={slug}>
                  <Link href={localizedPath(`${ROUTES.tracks}/${slug}`, lang)} className={LINK}>
                    {explorer.tracks[CONDITION_TRACK[slug]].tab}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </article>
      </main>
      <MinimalFooter showLanguage={false} className="border-t border-line-strong/60" />
    </div>
  );
}
