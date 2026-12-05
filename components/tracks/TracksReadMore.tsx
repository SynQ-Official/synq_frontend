"use client";

import { HomeSection } from "@/components/home/HomeSection";
import { SectionHeader } from "@/components/home/SectionHeader";
import { LocaleLink } from "@/components/shared/LocaleLink";
import { useLanguage } from "@/contexts/LanguageContext";
import { ROUTES } from "@/lib/config/routes";
import { CONDITION_SLUGS, conditionsCopy } from "@/lib/i18n/conditions";
import { tracksCopy } from "@/lib/i18n/tracks";
import { cn } from "@/lib/utils";

/** Links from the care paths overview to each condition page, with the page's own title as the link text. */
export function TracksReadMore() {
  const { siteLanguage: language } = useLanguage();
  const { ui, pages } = conditionsCopy[language];
  const { eyebrow } = tracksCopy[language].hero;

  return (
    <HomeSection id="read-more" labelledBy="read-more-title">
      <SectionHeader id="read-more-title" variant="editorial" eyebrow={eyebrow} titleA={ui.readMore} />
      <ul className="mt-12 grid gap-4 md:grid-cols-3 lg:mt-16">
        {CONDITION_SLUGS.map((slug) => (
          <li key={slug}>
            <LocaleLink
              href={`${ROUTES.tracks}/${slug}`}
              className={cn(
                "flex h-full min-h-11 rounded-panel border border-line bg-white p-6 text-[1.0625rem] leading-snug text-ink shadow-soft transition-colors hover:border-teal-500",
                "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-500",
              )}
            >
              {pages[slug].seo.title}
            </LocaleLink>
          </li>
        ))}
      </ul>
    </HomeSection>
  );
}
