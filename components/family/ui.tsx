"use client";

/**
 * The SynQ Family design system: every screen of the parent portal is built from these. Tokens and surfaces are in
 * `app/family/family.css`. Colour has one meaning everywhere: teal = act, sage = done, gold = still to do, rose = safety.
 */
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { ArrowRight, Check, type LucideIcon } from "lucide-react";
import { LocaleLink as Link } from "@/components/shared/LocaleLink";
import { buttonVariants } from "@/components/ui/button";
import { useLanguage } from "@/contexts/LanguageContext";
import { familyCopy, type FamilyCopy } from "@/lib/family/copy";
import { errorKind, type Gesture } from "@/lib/family/logic";
import { cn } from "@/lib/utils";

// ---------------------------------------------------------------- data
export function useFamilyCopy(): { t: FamilyCopy; lang: "en" | "ar"; dir: "ltr" | "rtl" } {
  const { language, siteLanguage, direction } = useLanguage();
  const lang = language === "ar" ? "ar" : "en";
  // French exists for the public registration page only (siteLanguage is French only there); the signed-in portal follows `lang`.
  return { t: familyCopy[siteLanguage], lang, dir: direction === "rtl" ? "rtl" : "ltr" };
}

/** Load once (and again on `reload`), with the error kept. Small on purpose: every screen reads fresh server state. */
export function useLoad<T>(load: () => Promise<T>, deps: unknown[]) {
  const [state, setState] = useState<{ data?: T; error?: unknown; loading: boolean }>({ loading: true });
  const [tick, setTick] = useState(0);
  // `deps` (e.g. the child id) decides when to load again; `load` is a fresh closure every render on purpose.
  const key = JSON.stringify(deps);
  useEffect(() => {
    let live = true;
    load().then((data) => { if (live) setState({ data, loading: false }); }, (error: unknown) => { if (live) setState({ error, loading: false }); });
    return () => { live = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, tick]);
  return { ...state, reload: () => setTick((n) => n + 1), setData: (data: T) => setState({ data, loading: false }) };
}

// ---------------------------------------------------------------- controls
export const skeletonClass = "lm-skeleton";

const focusRing = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-500";

/** A selectable choice (chips, scales, segmented options). */
export const choiceClass = (on: boolean) => cn(
  "inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border px-4 text-sm font-medium transition-colors", focusRing,
  on ? "border-teal-700 bg-teal-700 text-white shadow-sm" : "border-line bg-white text-ink-soft hover:border-teal-300 hover:bg-teal-50 hover:text-teal-800",
);

/** The shared app button: the same pill as the patient dashboard. */
export const buttonClass = (variant: "primary" | "secondary" = "primary") => buttonVariants({ variant: variant === "primary" ? "default" : "outline" });

/** A text link with an arrow: the quiet "go there" action inside a card. */
export const linkClass = cn("inline-flex min-h-11 items-center gap-1.5 rounded-full text-sm font-medium text-teal-700 underline-offset-4 hover:underline", focusRing);

export const inputClass = "mt-1.5 block w-full min-h-11 rounded-xl border border-line-strong bg-white px-3.5 py-2.5 text-base text-ink placeholder:text-ink-subtle focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-100";

/** A checkbox with its sentence, as one clear row. */
export const checkRowClass = "flex min-h-11 items-start gap-3 rounded-xl border border-line bg-white p-3 text-sm has-checked:border-teal-500 has-checked:bg-teal-50/60";

export function PrimaryButton({ children, className, type = "button", ...props }: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button type={type} {...props} className={cn(buttonClass("primary"), className)}>{children}</button>;
}

export function SecondaryButton({ children, className, type = "button", ...props }: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button type={type} {...props} className={cn(buttonClass("secondary"), className)}>{children}</button>;
}

/** The second level of navigation, inside one tab: one subject at a time instead of one very long page. */
export function SubTabs<T extends string>({ label, items, value, onChange }: { label: string; items: { key: T; label: string; icon: LucideIcon }[]; value: T; onChange: (key: T) => void }) {
  return (
    <nav aria-label={label} className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
      <ul className="flex w-max min-w-full gap-1 border-b border-line">
        {items.map(({ key, label: text, icon: Icon }) => (
          <li key={key}>
            <button type="button" aria-current={value === key ? "page" : undefined} onClick={() => onChange(key)}
              className={cn("-mb-px inline-flex min-h-11 items-center gap-2 whitespace-nowrap border-b-2 px-3 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-teal-500 sm:px-4",
                value === key ? "border-teal-700 text-teal-800" : "border-transparent text-ink-muted hover:text-ink")}>
              <Icon aria-hidden className="size-4 shrink-0" />{text}
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
}

// ---------------------------------------------------------------- surfaces
const BADGE_TONE = {
  neutral: "border-line bg-white text-ink-soft",
  teal: "border-teal-200 bg-teal-50 text-teal-800",
  sage: "border-sage-100 bg-sage-50 text-sage-700",
  amber: "border-gold-100 bg-gold-50 text-gold-700",
  rose: "border-rose-100 bg-rose-50 text-rose-700",
};
export function Badge({ tone = "neutral", children, className }: { tone?: keyof typeof BADGE_TONE; children: ReactNode; className?: string }) {
  return <span className={cn("inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium", BADGE_TONE[tone], className)}>{children}</span>;
}

const CARD_TONE = {
  plain: "fam-card",
  warn: "rounded-[var(--radius-card)] border border-gold-100 bg-gold-50",
  danger: "rounded-[var(--radius-card)] border border-rose-100 bg-rose-50",
  calm: "fam-band",
};

/** A card (or a tinted notice), with its padding. */
export function Card({ children, className, tone = "plain" }: { children: ReactNode; className?: string; tone?: keyof typeof CARD_TONE }) {
  return <section className={cn("lm-card", CARD_TONE[tone], className)}>{children}</section>;
}

const ICON_TONE = { teal: "bg-teal-50 text-teal-700", sage: "bg-sage-50 text-sage-700", amber: "bg-gold-50 text-gold-700", rose: "bg-rose-50 text-rose-700" };
export function IconTile({ icon: Icon, tone = "teal", className }: { icon: LucideIcon; tone?: keyof typeof ICON_TONE; className?: string }) {
  return <span aria-hidden className={cn("inline-flex size-10 shrink-0 items-center justify-center rounded-xl", ICON_TONE[tone], className)}><Icon className="size-[1.125rem]" /></span>;
}

/** A card's heading row: icon, title, a line of context, and an action on the end edge. */
export function CardTitle({ title, subtitle, icon, action, id, tone }: { title: ReactNode; subtitle?: ReactNode; icon?: LucideIcon; action?: ReactNode; id?: string; tone?: keyof typeof ICON_TONE }) {
  return (
    <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
      <div className="flex min-w-0 items-center gap-3">
        {icon && <IconTile icon={icon} tone={tone} />}
        <div className="min-w-0">
          <h2 id={id} className="text-lg font-medium leading-snug tracking-[-0.015em] text-ink rtl:tracking-normal">{title}</h2>
          {subtitle && <p className="mt-0.5 text-[0.8125rem] leading-snug text-ink-muted">{subtitle}</p>}
        </div>
      </div>
      {action}
    </div>
  );
}

/** The heading of a group of cards inside a page. */
export function SectionHeading({ title, lead, id, children }: { title: ReactNode; lead?: ReactNode; id?: string; children?: ReactNode }) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-3">
      <div className="min-w-0">
        <h2 id={id} className="text-xl font-medium leading-snug tracking-[-0.015em] text-ink rtl:tracking-normal">{title}</h2>
        {lead && <p className="mt-1 max-w-2xl text-sm leading-relaxed text-ink-muted">{lead}</p>}
      </div>
      {children}
    </header>
  );
}

/** A page's opening band: where you are, what this page is for, and its main action. */
export function PageHeading({ title, lead, eyebrow, icon, children }: { title: ReactNode; lead?: ReactNode; eyebrow?: string; icon?: LucideIcon; children?: ReactNode }) {
  return (
    <header className="fam-band flex flex-wrap items-center justify-between gap-x-6 gap-y-4 p-5 sm:p-7">
      <div className="flex min-w-0 items-center gap-4">
        {icon && <IconTile icon={icon} className="size-12 rounded-2xl bg-white shadow-sm" />}
        <div className="min-w-0">
          {eyebrow && <p className="mb-1 text-[0.8125rem] font-medium text-teal-700">{eyebrow}</p>}
          <h1 className="text-balance text-[clamp(1.625rem,1.2rem+1.4vw,2.25rem)] font-medium leading-[1.15] tracking-[-0.025em] text-ink rtl:tracking-normal">{title}</h1>
          {lead && <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-ink-muted sm:text-[0.9375rem]">{lead}</p>}
        </div>
      </div>
      {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
    </header>
  );
}

/** One number with its meaning. Numbers and units read left to right in both languages. */
export function StatTile({ label, value, hint }: { label: string; value: ReactNode; hint?: string }) {
  return (
    <div className="fam-inset min-w-0 break-inside-avoid p-3.5">
      <dt className="text-xs leading-snug text-ink-muted">{label}</dt>
      <dd className="mt-1.5 text-[1.625rem] font-medium leading-none tracking-[-0.03em] tabular-nums text-ink"><span dir="ltr">{value}</span></dd>
      {hint && <dd className="mt-1.5 text-xs text-ink-subtle">{hint}</dd>}
    </div>
  );
}

/** Nothing to show yet: say what is missing and offer the next step. */
export function Empty({ icon, children, action }: { icon: LucideIcon; children: ReactNode; action?: ReactNode }) {
  return (
    <div className="fam-inset flex flex-col items-center gap-3 px-5 py-7 text-center">
      <IconTile icon={icon} tone="sage" className="bg-white" />
      <p className="max-w-md text-sm leading-relaxed text-ink-muted">{children}</p>
      {action}
    </div>
  );
}

export function Notice({ kind, children }: { kind: "ok" | "error" | "info"; children: ReactNode }) {
  const cls = { ok: "text-sage-700", error: "text-rose-700", info: "text-ink-muted" }[kind];
  return <p role={kind === "error" ? "alert" : "status"} className={cn("text-sm", cls)}>{children}</p>;
}

/** True inside a child space that no clinician follows: copy picks its autonomous variant from it. */
export const AutonomousSpace = createContext(false);
export const useAutonomousSpace = () => useContext(AutonomousSpace);

/** A refusal or failure in the parent's words (never the raw API text). */
export function LoadError({ error, retry }: { error: unknown; retry?: () => void }) {
  const { t } = useFamilyCopy();
  const kind = errorKind(error);
  const autonomous = useAutonomousSpace();
  const text = kind === "not-active" ? t.notActive : kind === "denied" ? (autonomous ? t.autonomous.denied : t.denied) : t.error;
  return (
    <Card tone="warn">
      <Notice kind="info">{text}</Notice>
      {retry && kind !== "not-active" && kind !== "denied" && <SecondaryButton className="mt-3" onClick={retry}>{t.retry}</SecondaryButton>}
    </Card>
  );
}

// ---------------------------------------------------------------- the child and what protects them
export const initialOf = (name: string | null | undefined) => (Array.from(name?.trim() ?? "")[0] ?? "·").toUpperCase();

/**
 * The child's initial inside the circle of protection: one arc per gesture, filled when it is in place. It is a picture of
 * now only (no streak, nothing to lose); the words next to it carry the meaning.
 */
export function ChildCircle({ name, gestures, size = 72 }: { name: string | null; gestures: Gesture[]; size?: number }) {
  const r = 46;
  const length = 2 * Math.PI * r;
  const n = gestures.length;
  const gap = n > 1 ? 14 : 0;
  const arc = n ? length / n - gap : 0;
  return (
    <span aria-hidden className="relative inline-flex shrink-0 items-center justify-center" style={{ width: size, height: size }}>
      <svg viewBox="0 0 100 100" className="absolute inset-0 -rotate-90">
        {n === 0 && <circle cx="50" cy="50" r={r} fill="none" strokeWidth="5" className="stroke-teal-100" />}
        {gestures.map((g, i) => (
          <circle key={g.key} cx="50" cy="50" r={r} fill="none" strokeWidth="6" strokeLinecap="round"
            strokeDasharray={`${arc} ${length - arc}`} strokeDashoffset={-(i * (length / n) + gap / 2)}
            className="transition-[stroke] duration-500" style={{ stroke: g.done ? "var(--fam-sage)" : "rgb(217 164 65 / 0.35)" }} />
        ))}
      </svg>
      <span className="inline-flex size-[70%] items-center justify-center rounded-full bg-gradient-to-br from-teal-50 to-teal-100 font-medium text-ink" style={{ fontSize: size * 0.3 }}>{initialOf(name)}</span>
    </span>
  );
}

/** The gestures behind the circle: what is in place, and one tap to take care of the rest. Never blocks anything. */
export function GestureList({ gestures, href, autonomous = false }: { gestures: Gesture[]; href: (g: Gesture) => string; /** No clinician follows the child: the note step is the parent's own. */ autonomous?: boolean }) {
  const { t } = useFamilyCopy();
  return (
    <ul className="space-y-1.5">
      {gestures.map((g) => {
        const copy = t.gestures[g.key];
        const mark = (
          <span aria-hidden className={cn("inline-flex size-6 shrink-0 items-center justify-center rounded-full", g.done ? "bg-sage-700 text-white" : "border-2 border-dashed border-gold-600 bg-white")}>
            {g.done && <Check className="size-3.5" strokeWidth={3} />}
          </span>
        );
        return (
          <li key={g.key}>
            {g.done ? (
              <p className="flex min-h-11 items-center gap-3 rounded-xl px-3 py-1.5 text-sm text-ink-muted">{mark}<span className="min-w-0 flex-1">{copy.done}</span></p>
            ) : (
              <Link href={href(g)} className={cn("group flex min-h-11 items-center gap-3 rounded-xl border border-gold-100 bg-gold-50/70 px-3 py-1.5 text-sm font-medium text-ink transition-colors hover:border-gold-300 hover:bg-gold-50", focusRing)}>
                {mark}<span className="min-w-0 flex-1">{autonomous && g.key === "note" ? t.autonomous.noteTodo : copy.todo}</span>
                <ArrowRight aria-hidden className="size-4 shrink-0 text-gold-700 transition-transform group-hover:translate-x-0.5 rtl:-scale-x-100" />
              </Link>
            )}
          </li>
        );
      })}
    </ul>
  );
}
