"use client";

import { HomeSection } from "@/components/home/HomeSection";
import { PrimaryLink } from "@/components/home/Links";
import { Columns, NextSteps, PageHero, Questions, RingStatement } from "@/components/home/PageParts";
import { SectionHeader } from "@/components/home/SectionHeader";
import { BODY, BODY_SM, DISPLAY_L, DISPLAY_M, DISPLAY_S } from "@/components/home/typography";
import { Veil, type VeilForm } from "@/components/home/Veil";
import { LocaleLink as Link } from "@/components/shared/LocaleLink";
import { useLanguage } from "@/contexts/LanguageContext";
import { CONDITION_SLUGS, conditionPath, type ConditionSlug } from "@/lib/config/conditions";
import { ROUTES } from "@/lib/config/routes";
import type { ConditionCopy, ConditionsUi } from "@/lib/i18n/conditions";
import { REVEAL_VIEWPORT, fadeUp, stagger } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";

/** The hero's material takes the shape of what the page describes. */
const FORMS: Record<ConditionSlug, VeilForm> = { adhd: "leaps", "bipolar-disorder": "waves", psychosis: "echoes" };

type Props = {
  slug: ConditionSlug;
  copy: ConditionCopy;
  ui: ConditionsUi;
  sources: readonly { label: string; url: string }[];
};

/** The three conditions are one tap apart. */
function Siblings({ slug, label }: { slug: ConditionSlug; label: string }) {
  const { conditions } = useLanguage().dictionary.header;
  return (
    <nav aria-label={label}>
      <ul role="list" className="flex list-none flex-wrap gap-x-7 md:gap-x-10">
        {CONDITION_SLUGS.map((item, index) => (
          <li key={item}>
            <Link
              href={conditionPath(item)}
              aria-current={item === slug ? "page" : undefined}
              className="relative inline-flex min-h-11 items-center rounded-md text-[0.9375rem] text-ink-soft transition-colors duration-200 hover:text-ink aria-[current=page]:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-500"
            >
              {conditions[index]}
              {item === slug ? <motion.span layoutId="condition-thread" aria-hidden className="absolute inset-x-0 bottom-1.5 h-px bg-gold-600" /> : null}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** The signs, one large line each, along a gold thread that the reader's scroll draws. */
function Signs({ copy }: { copy: ConditionCopy }) {
  const list = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: list, offset: ["start 85%", "end 60%"] });
  const drawn = useTransform(() => scrollYProgress.get());

  return (
    <HomeSection id="signs" labelledBy="signs-title" tone="tint">
      <div className="grid gap-x-10 gap-y-10 lg:grid-cols-12">
        <SectionHeader variant="editorial" id="signs-title" eyebrow={copy.name} titleA={copy.signsTitle[0]} titleB={copy.signsTitle[1]} className="lg:sticky lg:top-32 lg:col-span-5 lg:self-start" />
        <div ref={list} className="relative lg:col-span-7">
          <span aria-hidden className="absolute inset-y-0 start-0 w-px bg-line-strong" />
          <motion.span aria-hidden style={{ scaleY: drawn }} className="absolute inset-y-0 start-0 w-0.5 origin-top bg-gold" />
          <ul role="list" className="list-none">
            {copy.signs.map((sign) => (
              <motion.li key={sign} variants={fadeUp(0, 22)} initial="hidden" whileInView="show" viewport={REVEAL_VIEWPORT} className={cn(DISPLAY_M, "text-pretty py-5 ps-7 text-[clamp(1.75rem,1.7vw+1.1rem,2.625rem)] leading-[1.12] text-ink md:py-7 md:ps-12 rtl:leading-[1.4]")}>
                {sign}
              </motion.li>
            ))}
          </ul>
        </div>
      </div>
    </HomeSection>
  );
}

/** Two things worth knowing, side by side. */
function Understand({ copy }: { copy: ConditionCopy }) {
  return (
    <HomeSection id="understand" labelledBy="understand-0" tone="base">
      <motion.div variants={stagger(0.12)} initial="hidden" whileInView="show" viewport={REVEAL_VIEWPORT} className="grid gap-x-16 max-md:gap-y-14 md:grid-cols-2 md:grid-rows-[auto_auto] lg:gap-x-28">
        {copy.sections.map(({ title, body }, index) => (
          // Titles share one row and texts the next, so both texts start on the same line.
          <motion.article key={title} variants={fadeUp(0, 22)} className="md:row-span-2 md:grid md:grid-rows-subgrid">
            <h2 id={`understand-${index}`} className={cn(DISPLAY_L, "max-w-[12em] text-balance text-[clamp(2rem,2.6vw+1rem,3.5rem)] leading-[1.06] text-ink rtl:leading-[1.35]")}>{title}</h2>
            <p className={cn(BODY, "mt-6 max-w-[52ch] text-pretty")}>{body}</p>
          </motion.article>
        ))}
      </motion.div>
    </HomeSection>
  );
}

/** What the daily space adds, over three crests. */
function Leans({ copy }: { copy: ConditionCopy }) {
  return (
    <HomeSection id="support" labelledBy="support-title" tone="base" className="!pb-0">
      <SectionHeader variant="editorial" id="support-title" eyebrow={copy.name} titleA={copy.leansTitle[0]} titleB={copy.leansTitle[1]} />
      <Columns items={copy.leans} className="mt-12 md:mt-16 md:grid-cols-3 md:grid-rows-[auto_auto]" />
      <Veil form="crests" className="relative -mt-6 ms-[calc(50%-50vw)] h-72 w-screen max-w-none md:-mt-10 md:h-[clamp(18rem,42svh,26rem)]" />
    </HomeSection>
  );
}

function Sources({ ui, sources }: Pick<Props, "ui" | "sources">) {
  return (
    <>
      <h3 className={cn(DISPLAY_S, "mt-14 text-ink")}>{ui.sourcesTitle}</h3>
      <ul role="list" className="mt-3 flex list-none flex-wrap gap-x-8">
        {sources.map(({ label, url }) => (
          <li key={url}>
            <a href={url} target="_blank" rel="noopener noreferrer" dir="ltr" lang="en" className="inline-flex min-h-11 items-center rounded-md text-[0.9375rem] text-teal-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-500">
              <span className="home-link-line">{label}</span>
            </a>
          </li>
        ))}
      </ul>
      <p className={cn(BODY_SM, "mt-4 max-w-[64ch]")}>{ui.disclaimer}</p>
    </>
  );
}

/** One condition's page, in the home page's material. Every word is in the server's HTML. */
export function ConditionPage({ slug, copy, ui, sources }: Props) {
  const { conditions } = useLanguage().dictionary.header;
  const others = CONDITION_SLUGS.map((item, index) => ({ slug: item, href: conditionPath(item), name: conditions[index] })).filter((item) => item.slug !== slug);

  return (
    <>
      <PageHero id="condition-title" name={copy.name} subtitle={copy.subtitle} lead={copy.what} form={FORMS[slug]} nav={<Siblings slug={slug} label={ui.paths} />}>
        <PrimaryLink href={ROUTES.mira}>{ui.mira}</PrimaryLink>
      </PageHero>
      <Signs copy={copy} />
      <Understand copy={copy} />
      <RingStatement id="help" title={copy.seek.title} body={copy.seek.body} href={ROUTES.help} action={ui.help} />
      <Leans copy={copy} />
      <Questions label={copy.name} title={copy.faqTitle} items={copy.faq.map(({ question, answer }) => [question, answer] as const)}>
        <Sources ui={ui} sources={sources} />
      </Questions>
      <NextSteps title={[ui.start.titleA, ui.start.titleB]} body={ui.start.body} href={ROUTES.mira} action={ui.mira} othersTitle={ui.others} others={others} />
    </>
  );
}
