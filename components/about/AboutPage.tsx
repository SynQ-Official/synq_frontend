"use client";

import { Grain } from "@/components/home/Atmosphere";
import { homeSerif } from "@/components/home/fonts";
import { MoreLink, PrimaryLink } from "@/components/home/Links";
import { TeamSection } from "@/components/home/TeamSection";
import { ACCENT_LIGHT, BODY, DISPLAY_M, DISPLAY_PAGE, DISPLAY_S, LABEL, SERIF } from "@/components/home/typography";
import { pad } from "@/components/home/accents";
import { MinimalFooter } from "@/components/layout/MinimalFooter";
import { SiteHeader } from "@/components/layout/site-header";
import { useLanguage } from "@/contexts/LanguageContext";
import { CONTACT, LINKEDIN_URL } from "@/lib/config/brand";
import { ROUTES } from "@/lib/config/routes";
import { aboutCopy } from "@/lib/i18n/about";
import { REVEAL_VIEWPORT, fadeUp, stagger } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { MotionConfig, motion } from "framer-motion";

/** /about: the same sheets, type and motion as the home page, opened by what SynQ stands for, then the founders. */
export function AboutPage() {
  const { siteLanguage: language, direction, dictionary } = useLanguage();
  const copy = aboutCopy[language];

  return (
    <MotionConfig reducedMotion="user">
      <div dir={direction} className={cn(homeSerif.variable, "relative isolate flex min-h-dvh flex-col overflow-x-clip bg-canvas text-ink")}>
        <div aria-hidden className="canvas-glow pointer-events-none absolute inset-0 -z-10" />
        <Grain tone="light" />
        <SiteHeader variant="public" />

        <main className="flex-1">
          <section aria-labelledby="about-title" className="page-container pb-28 pt-14 sm:pt-20 lg:pb-40 lg:pt-28">
            <motion.header variants={stagger(0.08)} initial="hidden" animate="show" className="max-w-4xl">
              <motion.p variants={fadeUp(0, 10)} className={cn(LABEL, "text-gold-700")}>
                {copy.eyebrow}
              </motion.p>
              <motion.h1 id="about-title" variants={fadeUp(0.05)} className={cn(DISPLAY_PAGE, "mt-5 text-balance text-ink")}>
                {copy.titleA} <span className={ACCENT_LIGHT}>{copy.titleB}</span>
              </motion.h1>
              <motion.p variants={fadeUp(0.15)} className={cn(BODY, "mt-8 max-w-2xl")}>
                {copy.intro}
              </motion.p>
            </motion.header>

            <h2 className={cn(LABEL, "mt-20 text-ink-soft lg:mt-28")}>{copy.principlesLabel}</h2>
            <motion.ol role="list" variants={stagger(0.12, 0.05)} initial="hidden" whileInView="show" viewport={REVEAL_VIEWPORT} className="mt-5 grid list-none grid-cols-1 border-t border-line-strong md:grid-cols-3">
              {copy.principles.map((principle, index) => (
                <motion.li key={principle.title} variants={fadeUp(0, 18)} className="border-b border-line-strong py-8 md:border-b-0 md:py-10 md:pe-10 md:[&:not(:first-child)]:border-s md:[&:not(:first-child)]:ps-10">
                  <span dir="ltr" aria-hidden className={cn(SERIF, "block text-[clamp(2.5rem,3vw,3.5rem)] font-light leading-none text-gold-300")}>
                    {pad(index + 1)}
                  </span>
                  <h3 className={cn(DISPLAY_S, "mt-6 text-balance text-ink")}>{principle.title}</h3>
                  <p className="mt-3 text-pretty text-[1rem] leading-[1.75] text-ink-soft">{principle.body}</p>
                </motion.li>
              ))}
            </motion.ol>
          </section>

          <TeamSection />

          <section aria-labelledby="about-contact" className="relative bg-white pb-24 pt-20 lg:pb-32 lg:pt-28">
            <div className="page-container grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-end">
              <div className="lg:col-span-7">
                <h2 id="about-contact" className={cn(DISPLAY_M, "text-balance text-ink")}>
                  {copy.contactTitle}
                </h2>
                <p className={cn(BODY, "mt-5 max-w-xl text-pretty")}>{copy.contactBody}</p>
              </div>
              <div className="flex flex-wrap items-center gap-x-8 gap-y-4 lg:col-span-5 lg:justify-end">
                <PrimaryLink href={ROUTES.support}>{copy.contactCta}</PrimaryLink>
                {CONTACT.email ? (
                  <a href={`mailto:${CONTACT.inbox}`} dir="ltr" className="inline-flex min-h-11 items-center text-[0.9375rem] text-teal-700">
                    <span className="home-link-line">{CONTACT.email}</span>
                  </a>
                ) : null}
                <a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center text-[0.9375rem] text-teal-700">
                  <span className="home-link-line">{dictionary.homeLanding.footer.followLinkedIn}</span>
                </a>
              </div>
            </div>
          </section>
        </main>

        <MinimalFooter showLanguage={false} className="border-t border-line-strong/60" />
      </div>
    </MotionConfig>
  );
}
