"use client";

import { ClinicianWorkspace } from "./ClinicianWorkspace";
import { HomeSection } from "@/components/home/HomeSection";
import { PrimaryLink } from "@/components/home/Links";
import { Columns, NextSteps, PageHero, Questions, RingStatement, ThreadSteps } from "@/components/home/PageParts";
import { SectionHeader } from "@/components/home/SectionHeader";
import { BODY, DISPLAY_L, DISPLAY_M, DISPLAY_S } from "@/components/home/typography";
import { Veil } from "@/components/home/Veil";
import { AGENTS, type AgentId } from "@/components/layout/site-header";
import { LocaleLink as Link } from "@/components/shared/LocaleLink";
import { useLanguage } from "@/contexts/LanguageContext";
import { CONDITION_PATHS } from "@/lib/config/conditions";
import { ROUTES } from "@/lib/config/routes";
import { assistantsCopy } from "@/lib/i18n/assistants";
import { EASE_OUT, REVEAL_VIEWPORT, fadeUp } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { useId, useState, type ReactNode } from "react";
import { ClinicianFile, LuminaBook, MiraStrip } from "./Screens";
import { AgentShell, useAgentPage } from "./shared";

/** Both sources of a page's words, its name, its button, and the two other assistants. */
function usePage(agent: AgentId) {
  const { dictionary, siteLanguage } = useLanguage();
  const { items } = dictionary.header.agents;
  return {
    ...useAgentPage(agent),
    words: assistantsCopy[siteLanguage],
    name: items[agent].name,
    others: AGENTS.filter((item) => item.id !== agent).map((item) => ({ href: item.href, name: items[item.id].name })),
  };
}

/** One question, its answers as large words; a gold thread marks the one chosen. Native radios, so the keyboard works. */
function Choice({ question, options, value, onChange, size }: { question: ReactNode; options: readonly string[]; value: number | null; onChange: (index: number) => void; size: string }) {
  const name = useId();
  return (
    <fieldset>
      <legend className="contents">{question}</legend>
      <div className="mt-4 flex flex-wrap gap-x-7 md:gap-x-9">
        {options.map((option, index) => (
          <label key={option} className="relative inline-flex min-h-12 cursor-pointer items-center">
            <input type="radio" name={name} checked={value === index} onChange={() => onChange(index)} className="peer absolute inset-0 cursor-pointer appearance-none rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal-500" />
            <span className={cn(size, "pointer-events-none text-teal-600 transition-colors duration-300 peer-checked:text-ink peer-hover:text-ink rtl:leading-[1.5]")}>{option}</span>
            {value === index ? <motion.span layoutId={name} aria-hidden transition={{ duration: 0.6, ease: EASE_OUT }} className="absolute inset-x-0 bottom-0.5 h-0.5 bg-gold" /> : null}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** /mira: a question and an answer. The hero says it with its form, the third section lets the visitor try one. */
export function MiraPage() {
  const { copy: agents, page, words, name, others, heroPrimary, ctaPrimary, primaryHref } = usePage("mira");
  const { ask, tools, ...copy } = words.mira;
  const [answer, setAnswer] = useState<number | null>(null);

  return (
    <AgentShell>
      <PageHero id="page-title" name={name} subtitle={copy.subtitle} lead={copy.lead} form="voices">
        <PrimaryLink href={primaryHref}>{heroPrimary}</PrimaryLink>
      </PageHero>
      <MiraStrip id="how" label={page.flow.eyebrow} title={[page.flow.titleA, page.flow.titleB]} steps={page.flow.steps} copy={agents.mira.preview} />
      <HomeSection id="try" labelledBy="try-title" tone="base">
        <div className="grid gap-x-10 gap-y-12 lg:grid-cols-12">
          <SectionHeader variant="editorial" id="try-title" eyebrow={name} titleA={ask.title[0]} titleB={ask.title[1]} className="lg:col-span-5" />
          <motion.div variants={fadeUp(0, 22)} initial="hidden" whileInView="show" viewport={REVEAL_VIEWPORT} className="lg:col-span-7">
            <Choice
              question={<p className={cn(DISPLAY_L, "text-balance text-[clamp(2rem,2.6vw+1rem,3.5rem)] leading-[1.08] text-ink rtl:leading-[1.35]")}>{ask.question}</p>}
              options={ask.options}
              value={answer}
              onChange={setAnswer}
              size={DISPLAY_M}
            />
            <p aria-live="polite" className={cn(BODY, "mt-6 min-h-[3.5em] max-w-[48ch] text-pretty")}>
              {answer === null ? ask.before : ask.after}
            </p>
          </motion.div>
        </div>
      </HomeSection>
      <RingStatement id="limits" title={copy.limits.title} body={copy.limits.body} href={ROUTES.help} action={words.help} />
      <HomeSection id="tools" labelledBy="tools-title" tone="base" className="!pb-0">
        <SectionHeader variant="editorial" id="tools-title" eyebrow={name} titleA={tools.title[0]} titleB={tools.title[1]} />
        <Columns
          className="mt-12 md:mt-16 md:grid-cols-3 md:grid-rows-[auto_auto]"
          items={tools.items.map(([tool, line], index) => ({
            name: <bdi dir="ltr">{tool}</bdi>,
            body: (
              <Link href={CONDITION_PATHS[index]} className="rounded-md text-ink-soft transition-colors duration-200 hover:text-teal-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-500">
                <span className="home-link-line">{line}</span>
              </Link>
            ),
          }))}
        />
        <Veil form="crests" className="relative -mt-6 ms-[calc(50%-50vw)] h-72 w-screen max-w-none md:-mt-10 md:h-[clamp(18rem,42svh,26rem)]" />
      </HomeSection>
      <Questions label={name} title={copy.faqTitle} items={copy.faq} />
      <NextSteps title={[page.cta.titleA, page.cta.titleB]} body={page.cta.body} href={primaryHref} action={ctaPrimary} othersTitle={words.others} others={others} />
    </AgentShell>
  );
}

/** /lumina: today's question is the hero itself. The answer sets the height of the gold fold, today, after the others. */
export function LuminaPage() {
  const { copy: agents, page, words, name, others, heroPrimary, ctaPrimary, primaryHref } = usePage("lumina");
  const copy = words.lumina;
  const { mood, cards, titleA, titleB } = agents.lumina.tracks;
  // Opens on "usual", the middle of a scale centred on the person's own usual.
  const [level, setLevel] = useState(2);

  return (
    <AgentShell>
      <PageHero
        id="page-title"
        name={name}
        subtitle={copy.subtitle}
        lead={copy.lead}
        form="days"
        level={level / (mood.levels.length - 1)}
        over={
          <div className="max-w-2xl">
            <Choice question={<p className={cn(DISPLAY_M, "text-ink rtl:leading-[1.4]")}>{mood.title}</p>} options={mood.levels} value={level} onChange={setLevel} size={cn(DISPLAY_S, "text-[1.25rem] leading-[1.2]")} />
            <p aria-live="polite" className="mt-3 min-h-[3.2em] max-w-[34ch] text-pretty text-[1.0625rem] leading-[1.6] text-ink-soft">
              {mood.messages[level]}
            </p>
          </div>
        }
      >
        <PrimaryLink href={primaryHref}>{heroPrimary}</PrimaryLink>
      </PageHero>
      <LuminaBook id="parts" label={page.flow.eyebrow} title={copy.book} pages={copy.parts} copy={agents.lumina.preview} />
      <HomeSection id="conditions" labelledBy="conditions-title" tone="base">
        <SectionHeader variant="editorial" id="conditions-title" eyebrow={agents.lumina.tracks.eyebrow} titleA={titleA} titleB={titleB} />
        <div className="mt-12 grid gap-x-16 max-md:gap-y-12 md:mt-16 md:grid-cols-2 md:grid-rows-[auto_auto_auto] lg:gap-x-28">
          {cards.map((card) => (
            <motion.article key={card.title} variants={fadeUp(0, 22)} initial="hidden" whileInView="show" viewport={REVEAL_VIEWPORT} className="border-t border-line-strong pt-6 md:row-span-3 md:grid md:grid-rows-subgrid">
              <p className="text-[0.9375rem] text-gold-700">{card.tag}</p>
              <h3 className={cn(DISPLAY_M, "mt-3 text-balance text-ink rtl:leading-[1.4]")}>{card.title}</h3>
              <p className={cn(BODY, "mt-4 max-w-[52ch] text-pretty")}>{card.line}</p>
            </motion.article>
          ))}
        </div>
      </HomeSection>
      <RingStatement id="limits" title={copy.limits.title} body={copy.limits.body} href={ROUTES.help} action={words.help} />
      <Questions label={name} title={copy.faqTitle} items={copy.faq} />
      <NextSteps title={[page.cta.titleA, page.cta.titleB]} body={page.cta.body} href={primaryHref} action={ctaPrimary} othersTitle={words.others} others={others} />
    </AgentShell>
  );
}

/** /clinician: many strands leave the patient, only the shared ones arrive. Then a day in four steps, and what the hub holds. */
export function ClinicianPage() {
  const { copy: agents, page, words, name, others, heroPrimary, ctaPrimary, primaryHref } = usePage("psy");
  const copy = words.psy;

  return (
    <AgentShell>
      <PageHero id="page-title" name={name} subtitle={copy.subtitle} lead={copy.lead} form="chosen">
        <PrimaryLink href={primaryHref}>{heroPrimary}</PrimaryLink>
      </PageHero>
      <ClinicianFile label={name} copy={agents.psy.preview} />
      <ClinicianWorkspace label={name} />
      <ThreadSteps id="how" label={page.flow.eyebrow} title={[page.flow.titleA, page.flow.titleB]} steps={page.flow.steps} />
      <HomeSection id="parts" labelledBy="parts-title" tone="base">
        <SectionHeader variant="editorial" id="parts-title" eyebrow={page.role.eyebrow} titleA={page.role.titleA} titleB={page.role.titleB} />
        <Columns className="mt-12 md:mt-16 md:grid-cols-2 lg:grid-cols-3 [&>li]:border-t [&>li]:border-line-strong [&>li]:pt-6 md:[&>li]:pb-12" items={page.role.items.map(([title, body]) => ({ name: title, body }))} />
      </HomeSection>
      <RingStatement id="limits" title={copy.limits.title} body={copy.limits.body} href={primaryHref} action={ctaPrimary} />
      <Questions label={name} title={copy.faqTitle} items={copy.faq} />
      <NextSteps title={[page.cta.titleA, page.cta.titleB]} body={page.cta.body} href={primaryHref} action={ctaPrimary} othersTitle={words.others} others={others} />
    </AgentShell>
  );
}
