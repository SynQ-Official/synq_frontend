"use client";

import { ArrowRight, ChevronDown } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { homeSerif } from "@/components/home/fonts";
import { SERIF } from "@/components/home/typography";
import { LocaleLink as Link } from "@/components/shared/LocaleLink";
import { useLanguage } from "@/contexts/LanguageContext";
import { CONDITION_PATHS } from "@/lib/config/conditions";
import { splitLangPrefix } from "@/lib/i18n/routing";
import { cn } from "@/lib/utils";

type ConditionsMenuProps = {
  triggerClassName: string;
  /** Rendered inside the trigger (the shared active thread). */
  indicator?: ReactNode;
  onOpenChange: (open: boolean) => void;
};

/**
 * "Care paths" disclosure: the three condition pages, opened on hover, click or Enter.
 * The panel is always in the HTML (hidden with CSS), so search engines find the condition pages from every public page.
 */
export function ConditionsMenu({ triggerClassName, indicator, onOpenChange }: ConditionsMenuProps) {
  const { dictionary } = useLanguage();
  const copy = dictionary.header;
  const { path } = splitLangPrefix(usePathname());
  const panelId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [open, setOpenState] = useState(false);

  const setOpen = (next: boolean) => {
    setOpenState(next);
    onOpenChange(next);
  };

  // On the document: a panel opened by the pointer has no focus inside it, and Escape or a tap elsewhere must still close it.
  useEffect(() => {
    if (!open) return;
    const close = () => {
      setOpenState(false);
      onOpenChange(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      if (rootRef.current?.contains(document.activeElement)) triggerRef.current?.focus();
      close();
    };
    const onPointer = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) close();
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [open, onOpenChange]);

  return (
    <div
      ref={rootRef}
      className="relative"
      onPointerEnter={(event) => event.pointerType === "mouse" && setOpen(true)}
      onPointerLeave={(event) => event.pointerType === "mouse" && setOpen(false)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
    >
      <button ref={triggerRef} type="button" aria-expanded={open} aria-controls={panelId} onClick={() => setOpen(!open)} className={cn(triggerClassName, "gap-1.5", open && "text-ink")}>
        {indicator}
        <span className="relative">{copy.links.tracks}</span>
        <ChevronDown aria-hidden className={cn("relative size-4 transition-transform duration-300 ease-out-soft", open && "rotate-180 text-teal-700")} />
      </button>

      {/* pt-3 bridges the gap under the trigger, so the pointer can travel to the panel. */}
      <div
        id={panelId}
        className={cn(
          homeSerif.variable,
          "absolute start-0 top-full z-50 w-72 pt-3 transition-[opacity,visibility] duration-200 motion-reduce:transition-none",
          open ? "visible opacity-100" : "invisible opacity-0",
        )}
      >
        <ul className="rounded-[1.75rem] border border-line bg-white p-2 shadow-float">
          {CONDITION_PATHS.map((href, index) => (
            <li key={href}>
              <Link
                href={href}
                onClick={() => setOpen(false)}
                aria-current={path === href ? "page" : undefined}
                className={cn(SERIF, "group flex min-h-14 items-center justify-between gap-3 rounded-[1.25rem] px-4 py-2 text-[1.25rem] leading-tight tracking-[-0.02em] text-ink rtl:tracking-normal outline-none transition-colors duration-200 hover:bg-teal-50 aria-[current=page]:bg-teal-50 focus-visible:ring-2 focus-visible:ring-teal-500")}
              >
                {copy.conditions[index]}
                <ArrowRight aria-hidden className="size-4 shrink-0 text-ink-subtle transition-transform duration-300 group-hover:translate-x-0.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5" />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
