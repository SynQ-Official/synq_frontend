"use client";

import { AgentShell } from "@/components/agents/shared";
import { EmergencyNumbers } from "@/components/help/EmergencyNumbers";
import { HomeSection } from "@/components/home/HomeSection";
import { PrimaryLink } from "@/components/home/Links";
import { Columns, PageHero, RingStatement } from "@/components/home/PageParts";
import { SectionHeader } from "@/components/home/SectionHeader";
import { BODY, BODY_SM, DISPLAY_L, DISPLAY_M } from "@/components/home/typography";
import { LEGAL, type Localized } from "@/config/legal";
import { useLanguage } from "@/contexts/LanguageContext";
import { CONTACT } from "@/lib/config/brand";
import { ROUTES } from "@/lib/config/routes";
import { assistantsCopy } from "@/lib/i18n/assistants";
import type { SiteLang } from "@/lib/i18n/config";
import { legalDocuments, legalUi, type LegalDocument, type LegalFact, type LegalSection } from "@/lib/i18n/legal";
import { trustCopy, type TrustId } from "@/lib/i18n/trust";
import { EASE_OUT, REVEAL_VIEWPORT, fadeUp } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { Plus } from "lucide-react";
import { useEffect, useMemo, useState, type ReactNode } from "react";

/** The four answers most readers come for, before the full text. */
const ESSENTIALS: readonly TrustId[] = ["privacy", "security", "responsible-ai", "data-handling"];

const FOCUS = "rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-500";

/** Which section is being read: drives the highlighted entry of the index. */
function useActiveSection(ids: readonly string[]) {
  const [active, setActive] = useState(ids[0] ?? "");
  useEffect(() => {
    const nodes = ids.map((id) => document.getElementById(id)).filter((node): node is HTMLElement => node !== null);
    if (nodes.length === 0 || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (visible) setActive(visible.target.id);
      },
      { rootMargin: "-25% 0px -60% 0px" },
    );
    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, [ids]);
  return active;
}

function factValue(fact: LegalFact, language: SiteLang): string | null {
  const value = LEGAL[fact];
  if (Array.isArray(value)) return value.length ? value.join(", ") : null;
  if (value && typeof value === "object") return (value as Localized)[language];
  return (value as string | null) ?? null;
}

/** A label and its value on one ruled line. */
function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid gap-x-8 gap-y-1 border-t border-line-strong py-4 sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
      <dt className={BODY_SM}>{label}</dt>
      <dd dir="auto" className="text-[1.0625rem] leading-[1.6] text-ink">
        {children}
      </dd>
    </div>
  );
}

/** Only the details the company has actually provided are shown. */
function ContactRows({ labels }: { labels: { emailLabel: string; phoneLabel: string; addressLabel: string } }) {
  const link = cn("home-link-line text-teal-700", FOCUS);
  return (
    <dl>
      {CONTACT.email ? (
        <Row label={labels.emailLabel}>
          <a href={`mailto:${CONTACT.inbox}`} className={link}>
            {CONTACT.email}
          </a>
        </Row>
      ) : null}
      {CONTACT.phone ? (
        <Row label={labels.phoneLabel}>
          <a href={`tel:${CONTACT.phone.replace(/\s+/g, "")}`} className={link}>
            <bdi dir="ltr">{CONTACT.phone}</bdi>
          </a>
        </Row>
      ) : null}
      {CONTACT.address ? <Row label={labels.addressLabel}>{CONTACT.address}</Row> : null}
    </dl>
  );
}

/** One section of a document: its title, then its statements. A fact that is not set in config/legal.ts is left out. */
function Clause({ section }: { section: LegalSection }) {
  const { siteLanguage: language } = useLanguage();
  const ui = legalUi[language];
  const trust = trustCopy[language];
  const training = LEGAL.journalsUsedForModelTraining;
  const rows: [string, string | null][] = [
    ...(section.facts ?? []).map((fact): [string, string | null] => [ui.facts[fact], factValue(fact, language)]),
    ...(section.retention ? LEGAL.retentionPeriods.map(({ category, period }): [string, string | null] => [ui.retention[category], period ? period[language] : null]) : []),
  ];
  const facts = rows.filter((row): row is [string, string] => row[1] !== null);

  return (
    <motion.section id={section.id} aria-labelledby={`${section.id}-title`} variants={fadeUp(0, 18)} initial="hidden" whileInView="show" viewport={REVEAL_VIEWPORT} className="scroll-mt-28 space-y-6">
      <h3 id={`${section.id}-title`} className={cn(DISPLAY_M, "text-balance text-ink rtl:leading-[1.4]")}>
        {section.title}
      </h3>
      {section.points.length > 1 ? (
        <ul role="list" className="list-none space-y-4">
          {section.points.map((point) => (
            <li key={point} className={cn(BODY, "max-w-[62ch] text-pretty border-s border-line-strong ps-5")}>
              {point}
            </li>
          ))}
        </ul>
      ) : (
        section.points.map((point) => (
          <p key={point} className={cn(BODY, "max-w-[62ch] text-pretty")}>
            {point}
          </p>
        ))
      )}
      {facts.length > 0 ? (
        <dl className="border-b border-line-strong">
          {facts.map(([label, value]) => (
            <Row key={label} label={label}>
              {value}
            </Row>
          ))}
        </dl>
      ) : null}
      {/* Shown only once the legal owner has answered it: either answer, stated wrongly, would mislead. */}
      {section.training && training !== null ? <p className={cn(BODY, "text-ink")}>{training ? ui.training.yes : ui.training.no}</p> : null}
      {section.emergency ? <EmergencyNumbers language={language} /> : null}
      {section.contact ? (
        <>
          <ContactRows labels={trust.contact} />
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <PrimaryLink href={ROUTES.support}>{trust.contact.formCta}</PrimaryLink>
            <span className={BODY_SM}>{trust.contact.formHint}</span>
          </div>
        </>
      ) : null}
    </motion.section>
  );
}

function Index({ document, active }: { document: LegalDocument; active: string }) {
  return (
    <ul role="list" className="list-none">
      {document.sections.map(({ id, title }) => (
        <li key={id}>
          <a href={`#${id}`} aria-current={active === id ? "location" : undefined} className={cn("relative flex min-h-11 items-center py-2 ps-5 text-[0.9375rem] leading-snug text-ink-soft transition-colors duration-200 hover:text-ink aria-[current=location]:text-ink", FOCUS)}>
            {active === id ? <motion.span layoutId={`${document.id}-thread`} aria-hidden transition={{ duration: 0.5, ease: EASE_OUT }} className="absolute inset-y-1.5 start-0 w-0.5 bg-gold" /> : null}
            {title}
          </a>
        </li>
      ))}
    </ul>
  );
}

/** A document: its title and index stay beside the text on wide screens; on phones the index opens on demand. */
function Document({ document, tone, label }: { document: LegalDocument; tone: "base" | "tint"; label: string }) {
  const ids = useMemo(() => document.sections.map((section) => section.id), [document]);
  const active = useActiveSection(ids);

  return (
    <HomeSection id={document.id} labelledBy={`${document.id}-title`} tone={tone}>
      <div className="grid gap-x-10 gap-y-10 lg:grid-cols-12">
        <div className="lg:sticky lg:top-24 lg:col-span-5 lg:self-start">
          <h2 id={`${document.id}-title`} className={cn(DISPLAY_L, "max-w-[9em] text-balance text-[clamp(2.25rem,2.6vw+1rem,3.5rem)] leading-[1.06] text-ink rtl:leading-[1.35]")}>
            {document.title}
          </h2>
          <nav aria-label={`${label}, ${document.title}`} className="mt-8 hidden max-w-xs border-s border-line-strong lg:block">
            <Index document={document} active={active} />
          </nav>
          <details className="group mt-6 border-y border-line-strong lg:hidden">
            <summary className={cn("flex min-h-14 cursor-pointer list-none items-center justify-between text-[1.0625rem] text-ink [&::-webkit-details-marker]:hidden", FOCUS)}>
              {label}
              <Plus aria-hidden strokeWidth={1.5} className="size-5 text-teal-700 transition-transform duration-300 group-open:rotate-45" />
            </summary>
            <div className="pb-4">
              <Index document={document} active={active} />
            </div>
          </details>
        </div>
        <div className="space-y-16 md:space-y-24 lg:col-span-7 lg:pt-2">
          {document.sections.map((section) => (
            <Clause key={section.id} section={section} />
          ))}
        </div>
      </div>
    </HomeSection>
  );
}

/**
 * /privacy: "Privacy Policy & Terms of Use". The essentials, then two separate documents, anchored #privacy and #terms
 * (/terms redirects to #terms). Facts come from config/legal.ts; a fact that is not set is left out.
 */
export function PrivacyPage() {
  const { siteLanguage: language } = useLanguage();
  const ui = legalUi[language];
  const trust = trustCopy[language];
  const [privacy, terms] = legalDocuments[language];
  const dates = [
    [ui.version, LEGAL.version],
    [ui.lastUpdated, LEGAL.lastUpdated],
  ].filter(([, value]) => value);

  return (
    <AgentShell>
      <PageHero id="page-title" name={ui.privacy} subtitle={ui.title} lead={ui.intro} form="shelter">
        <dl className="flex flex-wrap gap-x-8 gap-y-2 text-[0.9375rem]">
          {dates.map(([label, value]) => (
            <div key={label} className="flex gap-2">
              <dt className="text-ink-soft">{label}</dt>
              <dd dir="ltr" className="tabular-nums text-ink">{value}</dd>
            </div>
          ))}
        </dl>
      </PageHero>
      <HomeSection id="essentials" labelledBy="essentials-title" tone="tint">
        <SectionHeader variant="editorial" id="essentials-title" eyebrow={trust.eyebrow} titleA={trust.titleA} titleB={trust.titleB} />
        <Columns
          className="mt-12 md:mt-16 md:grid-cols-2 xl:grid-cols-4 [&>li]:border-t [&>li]:border-line-strong [&>li]:pt-6 max-xl:md:[&>li]:pb-10 lg:gap-x-10 xl:[&_h3]:text-[clamp(1.5rem,2vw,2.125rem)]"
          items={ESSENTIALS.map((id) => trust.sections.find((section) => section.id === id)!).map(({ title, summary }) => ({ name: title, body: summary }))}
        />
      </HomeSection>
      <Document document={privacy} tone="base" label={ui.contents} />
      <RingStatement id="principle" title={trust.principle} body={trust.contact.urgent} href={ROUTES.help} action={assistantsCopy[language].help} />
      <Document document={terms} tone="base" label={ui.contents} />
    </AgentShell>
  );
}
