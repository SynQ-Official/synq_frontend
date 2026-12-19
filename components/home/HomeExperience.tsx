"use client";

import { ProgressBar } from "@/components/home";
import { SectionRail } from "@/components/home/SectionRail";
import { SmoothScrollProvider } from "@/components/providers/SmoothScrollProvider";
import { useLanguage } from "@/contexts/LanguageContext";
import { useLanguageTransition } from "@/hooks/useLanguageTransition";
import { homeSerif } from "@/components/home/fonts";
import { cn } from "@/lib/utils";
import { FaqSection, FooterSection, Header, HealthcareSection, HeroSection, HowSection, TeamSection, WhatSection } from "@/components/home";
import { FilmsSection } from "./FilmsSection";
import styles from "./home.module.css";

/**
 * The home page: one material, the hero's thin translucent sheets, takes a new form in each section.
 * No loading screen: the server HTML is the first paint.
 */
export function HomeExperience() {
  const { direction } = useLanguage();
  // Content re-settles on language change; the fixed header and progress bar stay outside it.
  const contentRef = useLanguageTransition<HTMLDivElement>();

  return (
    <main dir={direction} className={cn(homeSerif.variable, styles.page, "home-page min-h-dvh w-full overflow-x-clip bg-white text-ink selection:bg-teal-200 selection:text-ink")}>
      <SmoothScrollProvider>
        <ProgressBar />
        <Header />
        <SectionRail />
        <div ref={contentRef}>
          <HeroSection />
          <WhatSection />
          <FilmsSection />
          <HowSection />
          <HealthcareSection />
          <TeamSection />
          <FaqSection />
          <FooterSection />
        </div>
      </SmoothScrollProvider>
    </main>
  );
}
