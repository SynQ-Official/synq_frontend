"use client";

import { useEffect, useRef } from "react";
import { AlertCircle, X } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { formsCopy } from "@/lib/i18n/forms";
import type { FormFailure } from "@/lib/forms/outcome";
import { cn } from "@/lib/utils";

/** Moves keyboard focus to a field by id (the first invalid one after a refused submit, or the target of a summary link). */
export function focusField(id: string): void {
  const el = document.getElementById(id);
  if (el instanceof HTMLElement) {
    el.focus({ preventScroll: false });
    el.scrollIntoView({ block: "center", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }
}

/** The reason a field was refused, under the field (for plain inputs; FormField has its own). */
export function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <span id={`${id}-error`} role="alert" className="mt-1 flex items-start gap-1.5 text-[0.8125rem] font-normal leading-5 text-rose-700">
      <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
      {message}
    </span>
  );
}

type Item = { id: string; label: string; message: string };

/** From two refused fields up: one list of what to fix, each line a link to its field. One error needs no summary, its field says it. */
export function FormErrorSummary({ items, attempt, className }: { items: Item[]; /** Counts refused submits: focus moves to the summary on each one, never while the person is fixing fields. */ attempt: number; className?: string }) {
  const { siteLanguage } = useLanguage();
  const copy = formsCopy[siteLanguage].summary;
  const ref = useRef<HTMLDivElement>(null);
  const count = items.length;
  // Focus lands on the summary on a refused submit, so a screen reader hears it before the fields.
  useEffect(() => {
    if (attempt > 0 && ref.current) ref.current.focus();
  }, [attempt]);
  if (count < 2) return null;
  return (
    <div ref={ref} tabIndex={-1} role="alert" className={cn("rounded-control border border-rose/40 bg-rose-50 p-4 text-sm text-rose-700 outline-none focus-visible:shadow-focus", className)}>
      <p className="flex items-center gap-2 font-semibold">
        <AlertCircle className="h-4 w-4 shrink-0" aria-hidden />
        {copy.many.replace("{count}", String(count))}
      </p>
      <ul className="mt-2 space-y-1">
        {items.map((item) => (
          <li key={item.id}>
            <button type="button" onClick={() => focusField(item.id)} className="text-start underline decoration-rose/50 underline-offset-2 hover:decoration-current focus-visible:outline-2 focus-visible:outline-offset-2">
              <span className="font-medium">{item.label}</span>: {item.message}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * A failed save stays on screen until the next attempt or a success (never a toast that disappears), with what it means
 * for the person: nothing saved, or "check first" after a network failure.
 */
export function FormFailureBanner({
  failure,
  onRetry,
  onDismiss,
  hint,
  className,
}: {
  failure: FormFailure | null;
  onRetry?: () => void;
  onDismiss?: () => void;
  /** Where to look to confirm a result that could not be confirmed ("Check Messages before trying again"). */
  hint?: string;
  className?: string;
}) {
  const { siteLanguage } = useLanguage();
  const copy = formsCopy[siteLanguage];
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (failure) ref.current?.focus();
  }, [failure]);
  if (!failure) return null;
  const text = copy.failure[failure.kind];
  const retryable = failure.kind === "unknown" || failure.kind === "server" || failure.kind === "rate";
  return (
    <div ref={ref} tabIndex={-1} role="alert" className={cn("flex items-start gap-3 rounded-control border border-rose/40 bg-rose-50 p-4 text-sm text-rose-700 outline-none focus-visible:shadow-focus", className)}>
      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
      <div className="min-w-0 flex-1">
        <p className="font-semibold">{text.title}</p>
        <p className="mt-0.5 leading-6">{text.body}</p>
        {failure.kind === "unknown" && hint ? <p className="mt-1 font-medium">{hint}</p> : null}
        {onRetry && retryable ? (
          <button type="button" onClick={onRetry} className="mt-2 font-semibold underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-offset-2">
            {copy.retry}
          </button>
        ) : null}
      </div>
      {onDismiss ? (
        <button type="button" onClick={onDismiss} aria-label={copy.dismiss} className="-m-1 rounded p-1 hover:bg-rose-100 focus-visible:outline-2">
          <X className="h-4 w-4" aria-hidden />
        </button>
      ) : null}
    </div>
  );
}
