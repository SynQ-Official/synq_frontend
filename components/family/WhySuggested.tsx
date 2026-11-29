"use client";

import type { SupportReason } from "@/lib/family/api";
import { reasonLines } from "@/lib/family/reasons";
import { useFamilyCopy } from "./FamilyShell";

/** Explains a suggestion in the reader's language. Renders nothing without reasons. */
export function WhySuggested({ reasons }: { reasons: SupportReason[] }) {
  const { lang } = useFamilyCopy();
  const lines = reasonLines(reasons, lang);
  if (lines.length === 0) return null;
  return <ul className="mt-2 space-y-0.5 text-xs text-ink-muted">{lines.map((line) => <li key={line}>{line}</li>)}</ul>;
}
