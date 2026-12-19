"use client";

import { EmergencyNote } from "@/components/legal/EmergencyNote";
import { BrandLogo } from "@/components/shared/BrandLogo";
import { LocaleLink as Link } from "@/components/shared/LocaleLink";
import { LanguageSwitcher } from "@/components/shared/LanguageSwitcher";
import { useLanguage } from "@/contexts/LanguageContext";
import { BRAND, CONTACT, LINKEDIN_URL } from "@/lib/config/brand";
import { CONDITION_PATHS } from "@/lib/config/conditions";
import { ROUTES } from "@/lib/config/routes";
import { cn } from "@/lib/utils";
import type { ReactNode } from "react";
import { Veil } from "./Veil";
import { DISPLAY_M, LABEL, SERIF } from "./typography";

/** Route for each label in `footer.links`, `footer.companyLinks` and `footer.legalLinks` (same order). */
const SPACE_HREFS = ["/#parents", "/#adults", "/#clinicians"] as const;
const HELP_HREFS = [ROUTES.about, ROUTES.support, ROUTES.signIn, ROUTES.signUp] as const;
const LEGAL_HREFS = [ROUTES.privacy, ROUTES.terms] as const;
const LINK_CLASS = "inline-flex min-h-11 items-center rounded-md text-[1rem] text-white/85 transition-colors duration-200 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-300";

/** One line of the index: what it is, then where it leads. */
function FooterRow({ title, children }: { title: string; children: ReactNode }) {
    return (
        <div className="border-t border-white/15 py-3 sm:grid sm:grid-cols-[9.5rem_minmax(0,1fr)] sm:items-baseline sm:gap-6">
            <h2 className={cn(LABEL, "pt-2 text-teal-200 sm:pt-0")}>{title}</h2>
            <ul className="flex flex-wrap gap-x-7">{children}</ul>
        </div>
    );
}

function FooterLinks({ title, hrefs, items }: { title: string; hrefs: readonly string[]; items: readonly string[] }) {
    return (
        <nav aria-label={title}>
            <FooterRow title={title}>
                {items.map((item, index) => (
                    <li key={item}>
                        <Link href={hrefs[index] ?? ROUTES.home} className={LINK_CLASS}>
                            <span className="home-link-line">{item}</span>
                        </Link>
                    </li>
                ))}
            </FooterRow>
        </nav>
    );
}

/**
 * Where the page goes under: the light ground sinks, swell after swell, into the deep one. Below the surface, the promise
 * in one sentence, the three spaces as large as it, then an index, the emergency numbers and the legal line.
 */
export const Footer = () => {
    const { dictionary } = useLanguage();
    const copy = dictionary.homeLanding.footer;

    return (
        <footer id="contact" className="relative isolate overflow-x-clip">
            {/* The gradient alone keeps the edge soft until the swells are drawn. */}
            <Veil form="tide" className="-mb-px h-52 w-full bg-[linear-gradient(to_top,var(--color-teal-950),transparent_45%)] text-teal-950 md:h-80" />
            <div className="bg-teal-950 text-white">
                <div className="page-container pb-8 pt-2 md:pb-10 md:pt-4">
                    <div className="grid gap-x-10 gap-y-12 lg:grid-cols-12">
                        <div className="lg:col-span-5">
                            <p className={cn(SERIF, "max-w-[13em] text-balance text-[clamp(2rem,2.4vw+1rem,3.25rem)] font-light leading-[1.1] tracking-[-0.03em] rtl:leading-[1.4] rtl:tracking-normal")}>{copy.tagline}</p>
                            <a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer" className={cn(LINK_CLASS, "mt-6 text-gold-300 hover:text-gold-100")}>
                                <span className="home-link-line">{copy.followLinkedIn}</span>
                            </a>
                        </div>

                        <div className="lg:col-span-7">
                            <nav aria-label={copy.product}>
                                <ul className="flex flex-wrap justify-between gap-x-6 pb-5 sm:justify-start sm:gap-x-12">
                                    {copy.links.map((item, index) => (
                                        <li key={item}>
                                            <Link href={SPACE_HREFS[index]} className={cn(DISPLAY_M, "text-[clamp(1.5rem,2.2vw+0.9rem,2.5rem)] inline-flex min-h-14 items-center rounded-md text-white transition-colors duration-200 hover:text-gold-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-300")}>
                                                <span className="home-link-line">{item}</span>
                                            </Link>
                                        </li>
                                    ))}
                                </ul>
                            </nav>
                            <FooterLinks title={dictionary.header.links.tracks} hrefs={CONDITION_PATHS} items={dictionary.header.conditions} />
                            <FooterLinks title={copy.company} hrefs={HELP_HREFS} items={copy.companyLinks} />
                            <FooterLinks title={copy.legal} hrefs={LEGAL_HREFS} items={copy.legalLinks} />
                            <FooterRow title={copy.contact}>
                                {CONTACT.email ? (
                                    <li>
                                        <a href={`mailto:${CONTACT.inbox}`} dir="ltr" className={LINK_CLASS}>
                                            <span className="home-link-line">{CONTACT.email}</span>
                                        </a>
                                    </li>
                                ) : null}
                                <li className="flex min-h-11 items-center text-white/85">{copy.city}</li>
                            </FooterRow>
                        </div>
                    </div>

                    <EmergencyNote className="mt-10 border-gold-300/40 bg-white/5 text-white/85 [&_a]:text-gold-100 [&_span]:text-white [&_svg]:text-gold-300" />

                    <div className="mt-8 flex flex-col items-center gap-5 text-center md:flex-row md:justify-between md:text-start">
                        <div className="flex items-center gap-4">
                            <BrandLogo size="sm" priority={false} className="rounded-full bg-canvas p-1.5" />
                            <p className="text-[0.875rem] text-white/75">
                                <bdi dir="ltr">© {new Date().getFullYear()} {BRAND.name}.</bdi> {copy.rights}
                            </p>
                        </div>
                        <LanguageSwitcher className="bg-white" />
                    </div>
                </div>
            </div>
        </footer>
    );
};
