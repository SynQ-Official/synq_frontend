"use client";

import { LocaleLink as Link } from "@/components/shared/LocaleLink";
import { REVEAL_VIEWPORT, fadeUp, stagger } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { useRef, type ReactNode } from "react";
import { WordReveal } from "./AnimationUtilities";
import { FaqList } from "./FaqSection";
import { HomeSection } from "./HomeSection";
import { PrimaryLink } from "./Links";
import { SectionHeader } from "./SectionHeader";
import { ACCENT_LIGHT, BODY, BODY_SM, DISPLAY_L, DISPLAY_M, DISPLAY_XL } from "./typography";
import { Veil, type VeilForm } from "./Veil";

/** The blocks shared by the public pages other than home: conditions, assistants, privacy and support. */

type Titles = readonly [string, string];

type PageHeroProps = {
  id: string;
  name: string;
  subtitle: string;
  lead: string;
  form: VeilForm;
  /** Height of today's fold (`days` only). */
  level?: number;
  /** Above the title: links to the sibling pages. */
  nav?: ReactNode;
  /** Under the lead: the page's one action. */
  children?: ReactNode;
  /** Set over the start of the veil, where the screen is wide and tall enough; before it elsewhere. */
  over?: ReactNode;
};

/** The opening of a page: its name, what it is, one action, and its own form of the veil under them. */
export function PageHero({ id, name, subtitle, lead, form, level, nav, children, over }: PageHeroProps) {
  return (
    <section aria-labelledby={id} className="relative isolate flex min-h-[calc(100svh-5rem)] flex-col overflow-hidden bg-white pb-8 md:pb-14">
      <div className={cn("page-container", nav ? "pt-4 md:pt-6" : "pt-8 md:pt-12")}>
        {nav}
        <div className={cn("grid gap-x-10 gap-y-6 lg:grid-cols-12 lg:items-end", nav && "mt-6 md:mt-10")}>
          <h1 id={id} className="text-balance lg:col-span-7">
            <span className={cn(DISPLAY_XL, "block text-[clamp(2.75rem,5.6vw+0.75rem,6.25rem)] leading-[1] text-ink rtl:leading-[1.25]")}>
              <WordReveal instant>{name}</WordReveal>
            </span>{" "}
            <span className={cn(DISPLAY_M, ACCENT_LIGHT, "mt-2 block md:mt-3 rtl:leading-[1.4]")}>{subtitle}</span>
          </h1>
          <div className="lg:col-span-5 lg:pb-1.5">
            <p className="max-w-[56ch] text-pretty text-[clamp(1.0625rem,0.4vw+0.95rem,1.25rem)] leading-[1.6] text-ink">{lead}</p>
            {children ? <div className="mt-6">{children}</div> : null}
          </div>
        </div>
      </div>

      {over ? <div className="page-container relative z-10 pt-10 md:pt-14">{over}</div> : null}
      <div className={cn("relative min-h-64 flex-1", over && "-mt-12 roomy:absolute roomy:inset-x-0 roomy:bottom-8 roomy:mt-0 roomy:h-[58%] roomy:min-h-0")}>
        <Veil form={form} level={level} className="absolute inset-0 size-full" />
      </div>
    </section>
  );
}

/** A gold thread drawn by the reader's scroll, and a few steps hanging from it: across on wide screens, down on phones. */
export function ThreadSteps({ id, label, title, steps }: { id: string; label: string; title: Titles; steps: readonly (readonly [title: string, line: string])[] }) {
  const list = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: list, offset: ["start 88%", "end 62%"] });
  const drawn = useTransform(() => scrollYProgress.get());

  return (
    <HomeSection id={id} labelledBy={`${id}-title`} tone="tint">
      <SectionHeader variant="editorial" id={`${id}-title`} eyebrow={label} titleA={title[0]} titleB={title[1]} />
      <div ref={list} className="relative mt-12 md:mt-20">
        <span aria-hidden className="absolute start-0 top-0 h-full w-px bg-line-strong lg:h-px lg:w-full" />
        <motion.span aria-hidden style={{ scaleY: drawn }} className="absolute inset-y-0 start-0 w-0.5 origin-top bg-gold lg:hidden" />
        <motion.span aria-hidden style={{ scaleX: drawn }} className="absolute inset-x-0 top-0 hidden h-0.5 origin-left bg-gold lg:block rtl:origin-right" />
        <ol role="list" className="grid list-none gap-y-10 ps-7 md:gap-x-10 lg:grid-cols-4 lg:grid-rows-[auto_auto] lg:gap-y-0 lg:ps-0 lg:pt-12">
          {steps.map(([name, line]) => (
            <motion.li key={name} variants={fadeUp(0, 22)} initial="hidden" whileInView="show" viewport={REVEAL_VIEWPORT} className="lg:row-span-2 lg:grid lg:grid-rows-subgrid">
              <h3 className={cn(DISPLAY_M, "text-balance text-[clamp(1.75rem,1.4vw+1rem,2.375rem)] leading-[1.12] text-ink rtl:leading-[1.4]")}>{name}</h3>
              <p className="mt-3 max-w-[34ch] text-pretty text-[1.0625rem] leading-[1.6] text-ink-soft">{line}</p>
            </motion.li>
          ))}
        </ol>
      </div>
    </HomeSection>
  );
}

/** Titles share one row and texts the next, so the texts of a row start on the same line. */
export function Columns({ items, className }: { items: readonly { name: ReactNode; body: ReactNode }[]; className?: string }) {
  return (
    <motion.ul role="list" variants={stagger(0.1)} initial="hidden" whileInView="show" viewport={REVEAL_VIEWPORT} className={cn("grid list-none gap-x-10 max-md:gap-y-9 lg:gap-x-16", className)}>
      {items.map(({ name, body }, index) => (
        <motion.li key={index} variants={fadeUp(0, 22)} className="md:row-span-2 md:grid md:grid-rows-subgrid">
          <h3 className={cn(DISPLAY_M, "text-balance text-ink rtl:leading-[1.4]")}>{name}</h3>
          <p className="mt-3 max-w-[38ch] text-pretty text-[1.0625rem] leading-[1.6] text-ink-soft">{body}</p>
        </motion.li>
      ))}
    </motion.ul>
  );
}

/** The one deep moment of a page: the words hold the centre of the ring, as on the home page. */
export function RingStatement({ id, title, body, children, ...link }: { id: string; title: string; body: string } & ({ href: string; action: string; children?: never } | { href?: never; action?: never; children: ReactNode })) {
  return (
    <HomeSection id={id} labelledBy={`${id}-title`} tone="deep" className="grid min-h-[calc(100svh+3.5rem)] content-center !overflow-hidden !py-40 md:!pb-32 md:!pt-20">
      <Veil form="ring" tone="dark" className="absolute inset-x-0 top-0 -z-10 h-[calc(100%-2rem)] w-full md:h-[calc(100%-3.5rem)]" />
      <div className="mx-auto flex max-w-2xl flex-col items-center text-center">
        <h2 id={`${id}-title`} className={cn(DISPLAY_L, "text-balance text-[clamp(2.25rem,3.4vw+1rem,4.25rem)] leading-[1.05] text-white max-md:max-w-[19rem] rtl:leading-[1.35]")}>
          <WordReveal>{title}</WordReveal>
        </h2>
        <p className={cn(BODY, "mt-6 max-w-[54ch] text-pretty leading-[1.65] text-white max-md:max-w-[19rem]")}>{body}</p>
        <div className="mt-8 text-balance">
          {children ?? (
            <PrimaryLink href={link.href!} tone="light">
              {link.action}
            </PrimaryLink>
          )}
        </div>
      </div>
    </HomeSection>
  );
}

/** Questions, with the title held beside them. `children` follows the list. */
export function Questions({ label, title, items, children }: { label: string; title: Titles; items: readonly (readonly [question: string, answer: string])[]; children?: ReactNode }) {
  return (
    <HomeSection id="faq" labelledBy="faq-title" tone="tint">
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-10">
        <SectionHeader variant="editorial" id="faq-title" eyebrow={label} titleA={title[0]} titleB={title[1]} className="lg:sticky lg:top-32 lg:col-span-5 lg:self-start" />
        <div className="lg:col-span-7">
          <FaqList items={items} />
          {children}
        </div>
      </div>
    </HomeSection>
  );
}

/** Where to go from here: the page's action, and the neighbouring pages. */
export function NextSteps({ title, body, href, action, othersTitle, others }: { title: Titles; body: string; href: string; action: string; othersTitle: string; others: readonly { href: string; name: string }[] }) {
  return (
    <HomeSection id="start" labelledBy="start-title" tone="base" className="!pb-10 md:!pb-16">
      <div className="grid gap-x-10 gap-y-14 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <SectionHeader variant="editorial" id="start-title" eyebrow={action} titleA={title[0]} titleB={title[1]} intro={body} />
          <div className="mt-8">
            <PrimaryLink href={href}>{action}</PrimaryLink>
          </div>
        </div>
        <nav aria-label={othersTitle} className="lg:col-span-5 lg:col-start-8 lg:self-end">
          <p className={BODY_SM}>{othersTitle}</p>
          <ul role="list" className="mt-3 list-none border-t border-line-strong">
            {others.map((item) => (
              <li key={item.href} className="border-b border-line-strong">
                <Link href={item.href} className="group flex min-h-20 items-center justify-between gap-6 rounded-md py-4 text-ink transition-colors duration-300 hover:text-teal-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-500">
                  <span className={cn(DISPLAY_M, "text-balance rtl:leading-[1.4]")}>{item.name}</span>
                  <ArrowRight aria-hidden className="size-5 shrink-0 transition-transform duration-500 ease-out-soft group-hover:translate-x-1 rtl:-scale-x-100 rtl:group-hover:-translate-x-1" />
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </HomeSection>
  );
}
