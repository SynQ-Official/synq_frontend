"use client";

import { useCallback } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { failureText } from "@/lib/i18n/forms";
import { classifyFailure } from "./outcome";

/** `text(error, fallback)`: the sentence for a caught save error, in the reader's language (see `failureText`). */
export function useFailureText() {
  const { siteLanguage } = useLanguage();
  return useCallback((error: unknown, fallback: string) => failureText(classifyFailure(error), fallback, siteLanguage), [siteLanguage]);
}
