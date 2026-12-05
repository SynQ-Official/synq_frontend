"use client";

import { type ReactNode } from "react";
import { MotionConfig } from "framer-motion";
import { LanguageProvider } from "@/contexts/LanguageContext";
import type { SiteLang } from "@/lib/i18n/config";

export function AppProviders({ children, initialLanguage, routeLanguage }: { children: ReactNode; initialLanguage: SiteLang; routeLanguage?: SiteLang | null }) {
  return (
    <LanguageProvider initialLanguage={initialLanguage} routeLanguage={routeLanguage}>
      {/* Honors prefers-reduced-motion for every Framer Motion transform. */}
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </LanguageProvider>
  );
}
