"use client";

import type { CSSProperties, HTMLAttributes, ReactNode } from "react";
import { AlertCircle, Inbox, type LucideIcon } from "lucide-react";
import { DISPLAY_PAGE, SERIF } from "@/components/home/typography";
import { Veil, type VeilForm } from "@/components/home/Veil";
import { Button } from "@/components/ui/button";
import { useCalmTrack } from "@/hooks/useCalmTrack";
import { usePatientCopy } from "@/hooks/usePatientCopy";
import { cn } from "@/lib/utils";

/** A white sheet with a hairline edge. `lift` adds the hover raise for clickable cards. */
export function GlassCard({
  as: Tag = "section",
  lift = false,
  className,
  ...props
}: { as?: "section" | "div" | "aside" | "article"; lift?: boolean } & HTMLAttributes<HTMLElement>) {
  return <Tag className={cn("lm-glass lm-card", lift && "lm-card-lift", className)} {...props} />;
}

/** A quiet presence: a ring drawn in gold. */
export function LuminaOrb({ size = 48, breathe = true, className }: { size?: number; breathe?: boolean; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn("lm-orb", breathe && "lm-orb-breathe", className)}
      style={{ "--orb": `${size}px` } as CSSProperties}
    />
  );
}

export function Skeleton({ className, style }: { className?: string; style?: CSSProperties }) {
  return <div aria-hidden className={cn("lm-skeleton", className)} style={style} />;
}

/** `id` lets the card point `aria-labelledby` at this heading. */
export function SectionTitle({ id, title, subtitle, action }: { id?: string; title: string; subtitle?: string; action?: ReactNode }) {
  return (
    <div className="mb-5 flex items-start justify-between gap-3">
      <div className="min-w-0">
        <h2 id={id} className={cn(SERIF, "text-[1.5rem] font-light leading-[1.15] tracking-[-0.02em] text-ink sm:text-[1.625rem] rtl:text-[1.375rem] rtl:leading-[1.4] rtl:tracking-normal")}>{title}</h2>
        {subtitle && <p className="mt-1 text-[0.875rem] leading-snug text-muted-foreground">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

/**
 * The one opening of every patient screen: the title in the public site's serif, a line of context and, on the end
 * edge, the screen's own actions, over the screen's own form of the veil. It stays still on the calm tracks.
 */
export function PageIntro({ title, subtitle, action, form }: { title: ReactNode; subtitle?: ReactNode; action?: ReactNode; form: VeilForm }) {
  const calm = useCalmTrack();
  return (
    <header className="relative isolate mb-6 flex flex-col justify-end pb-4 sm:min-h-[15rem] sm:pb-6 lg:mb-8 lg:min-h-[17rem] lg:pb-8">
      {/* Above the words on a phone, beside them from there on; it fades out before it reaches them. */}
      <Veil
        form={form}
        still={calm}
        className="-z-10 h-28 w-full max-sm:mb-3 max-sm:[mask-image:linear-gradient(#000_70%,transparent)] sm:absolute sm:end-0 sm:top-0 sm:h-full sm:w-[72%] sm:[mask-composite:intersect] sm:[mask-image:linear-gradient(to_right,transparent_6%,#000_58%),linear-gradient(#000_80%,transparent)]"
      />
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
        <div className="min-w-0">
          <h1 className={cn(DISPLAY_PAGE, "text-ink")}>{title}</h1>
          {subtitle && <p className="mt-3 max-w-[26rem] xl:max-w-[34rem] text-[0.9375rem] leading-relaxed text-ink-soft sm:text-base">{subtitle}</p>}
        </div>
        {action && <div className="flex flex-wrap items-center gap-2">{action}</div>}
      </div>
    </header>
  );
}

export function EmptyState({ icon: Icon = Inbox, title, body, action }: { icon?: LucideIcon; title: string; body?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-[1.75rem] border border-line bg-white px-6 py-12 text-center">
      <Icon className="size-6 text-teal-600" strokeWidth={1.5} aria-hidden />
      <p className={cn(SERIF, "text-[1.375rem] font-light leading-tight text-ink")}>{title}</p>
      {body && <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">{body}</p>}
      {action}
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message?: string; onRetry?: () => void }) {
  const copy = usePatientCopy();
  return (
    <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-100 bg-rose-50/80 px-4 py-3 text-sm text-rose-700">
      <span className="inline-flex items-center gap-2"><AlertCircle className="size-4 shrink-0" aria-hidden />{message ?? copy.common.loadError}</span>
      {onRetry && <Button variant="outline" size="sm" onClick={onRetry}>{copy.common.retry}</Button>}
    </div>
  );
}

