"use client";

import { useLanguage } from "@/contexts/LanguageContext";
import { healthcareCopy } from "@/lib/i18n/healthcare";
import { homeHowCopy } from "@/lib/i18n/homeHow";
import { homeSpacesCopy } from "@/lib/i18n/homeSpaces";
import { homeStoryCopy } from "@/lib/i18n/homeStory";
import { teamCopy } from "@/lib/i18n/team";
import { cn } from "@/lib/utils";
import { useEffect, useState } from "react";

/**
 * A quiet index along the reading edge: where you are, and a way to jump. Ink on the light
 * sheets, white on the deep ones.
 */
export function SectionRail() {
    const { dictionary, siteLanguage: language } = useLanguage();
    const copy = dictionary.homeLanding;
    const story = homeStoryCopy[language];
    const spaces = homeSpacesCopy[language];
    const [active, setActive] = useState("home");

    const items = [
        { id: "home", label: copy.nav.home },
        { id: "what", label: story.what.rail },
        { id: "spaces", label: story.what.filmsLabel },
        { id: "how", label: homeHowCopy[language].how.rail },
        { id: "healthcare", label: healthcareCopy[language].rail },
        { id: "team", label: teamCopy[language].rail },
        { id: "faq", label: spaces.faq.rail },
    ];

    useEffect(() => {
        // The footer has no entry of its own: the index steps aside there.
        const targets = [...items.map((item) => item.id), "contact"].map((id) => document.getElementById(id)).filter((node): node is HTMLElement => node !== null);
        const observer = new IntersectionObserver(
            (entries) => entries.forEach((entry) => entry.isIntersecting && setActive(entry.target.id)),
            { rootMargin: "-45% 0px -50% 0px" },
        );
        targets.forEach((node) => observer.observe(node));
        return () => observer.disconnect();
        // The ids are constant; only the labels change with the language.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    return (
        <nav aria-label={copy.nav.home} className={cn("pointer-events-none fixed end-5 top-1/2 z-40 hidden -translate-y-1/2 transition-[opacity,visibility] duration-500 xl:block", active === "contact" && "invisible opacity-0")}>
            <ul className={cn("flex flex-col items-end gap-0.5 transition-colors duration-500", active === "healthcare" || active === "spaces" ? "text-white" : "text-ink")}>
                {items.map((item) => {
                    const current = active === item.id;
                    return (
                        <li key={item.id}>
                            <a
                                href={`#${item.id}`}
                                aria-current={current ? "location" : undefined}
                                className="group pointer-events-auto flex items-center gap-3 rounded-full py-2 ps-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current"
                            >
                                <span
                                    className={cn(
                                        "text-[0.75rem] font-medium opacity-0 transition-[opacity,transform] duration-300 ease-out-soft group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100",
                                        "translate-x-2 rtl:-translate-x-2",
                                    )}
                                >
                                    {item.label}
                                </span>
                                <span
                                    aria-hidden
                                    className={cn("block rounded-full bg-current transition-[height,opacity] duration-500 ease-out-soft", current ? "h-7 w-[3px] opacity-100" : "h-1.5 w-1.5 opacity-45 group-hover:opacity-100")}
                                />
                            </a>
                        </li>
                    );
                })}
            </ul>
        </nav>
    );
}
