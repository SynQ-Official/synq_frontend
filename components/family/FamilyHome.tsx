"use client";

import { LocaleLink as Link } from "@/components/shared/LocaleLink";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowRight, BedDouble, CheckCircle2, Clock, HeartPulse, Moon, Plus, ShieldCheck, Sparkles, Sun, Sunrise, Sunset, Target, TrendingUp, UserPlus, UserRound, Zap, type LucideIcon } from "lucide-react";
import { ParentSelf } from "./ParentSelf";
import { AttentionCard } from "./ChildSpace";
import { FatigueNudge, TonightCard } from "./ParentFlow";
import { ScoreRing } from "@/components/patient/ui/ScoreRing";
import { useLanguage } from "@/contexts/LanguageContext";
import { familyApi, type ChildLink, type Overview, type Permission, type Relationship } from "@/lib/family/api";
import { FAMILY_CONSENT_VERSION, FAMILY_TERMS_VERSION } from "@/lib/family/copy";
import { connectOffered, errorKind, grantedOf, hasOpenSpace, protectionGestures, todayEntry, visibleTabs, type FamilyTab } from "@/lib/family/logic";
import { dayPart, formatDay } from "@/lib/patient/format";
import { EASE_OUT } from "@/lib/motion";
import { VerifyToUseNotice } from "@/components/auth/EmailVerificationBanner";
import { cn } from "@/lib/utils";
import { Badge, buttonClass, Card, CardTitle, checkRowClass, ChildCircle, choiceClass, Empty, GestureList, initialOf, inputClass, LoadError, Notice, PrimaryButton, SecondaryButton, SectionHeading, skeletonClass, useFamilyCopy, useLoad } from "./ui";
import { WithdrawRequest } from "./FamilySettings";
import { refreshKits } from "@/lib/family/sos";
import { WeekStrip } from "./Faces";
import { useFailureText } from "@/lib/forms/useFailureText";

const PERMISSIONS: Permission[] = ["canCheckin", "canJournal", "canViewReports", "canUseGuidance", "canViewResources", "canUseSafetyPlan", "childSelfReport", "viewChildSelfReport", "showClinician"];
const RELATIONSHIPS: Relationship[] = ["MOTHER", "FATHER", "LEGAL_GUARDIAN", "OTHER_CAREGIVER"];
const STATUS_BADGE: Record<ChildLink["status"], "neutral" | "sage" | "amber" | "rose"> = {
  DRAFT: "neutral", PENDING_REVIEW: "neutral", APPROVED: "amber", ACTIVE: "sage", REJECTED: "rose", SUSPENDED: "amber", REVOKED: "neutral", AUTONOMOUS: "sage",
};
const DAY_ICON = { morning: Sunrise, afternoon: Sun, evening: Sunset, night: Moon } as const;
const SHORTCUT_ICON: Partial<Record<FamilyTab, LucideIcon>> = { space: BedDouble, progress: TrendingUp, crisis: ShieldCheck };
/** The four rings of the last observation, as on the patient's "Today's wellbeing": 1..5 answers drawn on the 0..10 ring. */
const RINGS = [
  { field: "mood", icon: HeartPulse }, { field: "energy", icon: Zap }, { field: "focus", icon: Target }, { field: "sleepQuality", icon: Moon },
] as const;

/** One block that settles a beat after the one before it (still under reduced motion: the shell sets MotionConfig). */
function Cell({ index, className, children }: { index: number; className?: string; children: ReactNode }) {
  return (
    <motion.div className={cn("min-w-0", className)} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: EASE_OUT, delay: 0.1 + index * 0.05 }}>
      {children}
    </motion.div>
  );
}

/** `/family` is the complete overview; `?view=me` is the parent's own space, outside every child. */
export function FamilyHome() {
  return useSearchParams().get("view") === "me" ? <ParentSelf /> : <FamilyOverview />;
}

/**
 * The family overview answers, in order: is there anything urgent, what looks after each child right now, and what can
 * I do about it. Alerts come first and full width; each child has their circle of protection; the parent's own space and
 * tonight's idea sit beside. Requests that are not open yet follow, each with its next step.
 */
function FamilyOverview() {
  const { t } = useFamilyCopy();
  const children = useLoad(() => familyApi.children().then((r) => r.data), []);
  const me = useLoad(() => familyApi.me().then((r) => r.data), []);
  const mine = useLoad(() => familyApi.wellbeing(7).then((r) => r.data), []);
  const [adding, setAdding] = useState(false);
  const active = children.data?.filter((c) => hasOpenSpace(c)) ?? [];
  const others = children.data?.filter((c) => c.status !== "ACTIVE" && c.status !== "AUTONOMOUS") ?? [];
  const ids = active.map((c) => c.childId);
  // One overview per open space, loaded once and shared by the welcome band, the alerts and each child's card.
  const overviews = useLoad(() => Promise.all(ids.map((id) => familyApi.overview(id).then((r) => r.data, () => null))), [ids]);
  const byId = new Map(ids.map((id, i) => [id, overviews.data?.[i] ?? null]));
  const youDone = mine.data ? !!todayEntry(mine.data) : null;

  return (
    <div className="space-y-5 lg:space-y-6">
      <FamilyWelcome name={me.data?.firstName ?? ""} active={active} byId={byId} onAdd={adding ? undefined : () => setAdding(true)} />
      {active.map((link) => {
        const data = byId.get(link.childId);
        return data && data.attention.length > 0 ? <AttentionFor key={link.childId} name={link.firstName} data={data} /> : null;
      })}
      {adding && <AddChild onDone={() => { setAdding(false); children.reload(); }} onCancel={() => setAdding(false)} />}
      {children.error ? <LoadError error={children.error} retry={children.reload} /> : null}
      {children.loading && !children.data && <div aria-hidden className={cn(skeletonClass, "h-96")} />}
      {children.data?.length === 0 && !adding && (
        <Card>
          <Empty icon={UserPlus} action={<PrimaryButton onClick={() => setAdding(true)}><Plus aria-hidden />{t.home.add}</PrimaryButton>}>{t.home.empty}</Empty>
        </Card>
      )}

      {children.data && children.data.length > 0 && (
        <div className="grid items-start gap-5 lg:grid-cols-12 lg:gap-6">
          <div className="grid min-w-0 gap-5 lg:col-span-8 lg:gap-6">
            {active.map((link, i) => (
              <Cell key={link.childId} index={i}>
                <ChildToday link={link} overview={byId.get(link.childId)} loading={overviews.loading} onChange={children.reload} />
              </Cell>
            ))}
            {others.length > 0 && (
              <section aria-labelledby="pending-title" className="space-y-4">
                <SectionHeading id="pending-title" title={t.dash.pending} />
                {others.map((link) => <RequestCard key={link.childId} link={link} onChange={children.reload} />)}
              </section>
            )}
          </div>
          <div className="grid min-w-0 gap-5 lg:col-span-4 lg:gap-6">
            <FatigueNudge />
            {active.map((link) => link.permissions?.canViewResources && (
              <TonightCard key={link.childId} childId={link.childId} version={byId.get(link.childId)?.lastCheckin?.updatedAt} />
            ))}
            <YouCard done={youDone} />
          </div>
        </div>
      )}
    </div>
  );
}

/** The day's welcome: the greeting, the one next step, and each child's circle of protection at a glance. */
function FamilyWelcome({ name, active, byId, onAdd }: { name: string; active: ChildLink[]; byId: Map<string, Overview | null>; onAdd?: () => void }) {
  const { t } = useFamilyCopy();
  const { language } = useLanguage();
  const part = dayPart();
  const DayIcon = DAY_ICON[part];
  const greeting = t.dash.greeting[part === "night" ? "evening" : part];
  // The next step: the first open space not recorded today (when the parent may record), else the first open space.
  const firstTodo = active.find((c) => c.permissions?.canCheckin && byId.get(c.childId) && !byId.get(c.childId)!.todayRecorded);
  const target = firstTodo ?? active[0];

  return (
    <section aria-labelledby="family-welcome-title" className="fam-band grid gap-6 p-5 sm:p-7 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center lg:gap-10">
      <div className="min-w-0">
        <p className="flex items-center gap-2 text-sm font-medium text-teal-700"><DayIcon className="size-4" aria-hidden />{formatDay(new Date(), language, { weekday: "long", month: "long", day: "numeric" })}</p>
        <h1 id="family-welcome-title" className="mt-2 text-balance text-[clamp(1.875rem,1.3rem+2vw,2.75rem)] font-medium leading-[1.12] tracking-[-0.03em] text-ink rtl:tracking-normal">
          {greeting}{name ? <>, <span dir="auto" className="text-teal-700">{name}</span></> : null}
        </h1>
        <p className="mt-3 max-w-xl text-[0.9375rem] leading-relaxed text-ink-soft">{t.dash.line(active.length)}</p>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          {target && (
            <Link href={`/family/children/${target.childId}`} className={buttonClass("primary")}>
              {firstTodo ? t.dash.record(target.firstName ?? "") : t.dash.open(target.firstName ?? "")}<ArrowRight aria-hidden className="rtl:-scale-x-100" />
            </Link>
          )}
          {onAdd && <SecondaryButton onClick={onAdd}><Plus aria-hidden />{t.home.add}</SecondaryButton>}
        </div>
      </div>
      {active.length > 0 && (
        <ul className="flex flex-wrap gap-3">
          {active.map((c) => {
            const data = byId.get(c.childId);
            const gestures = data ? protectionGestures(data) : [];
            return (
              <li key={c.childId}>
                <Link href={`/family/children/${c.childId}`} className="flex w-36 flex-col items-center gap-2 rounded-2xl border border-line bg-white/80 px-3 py-4 text-center transition-colors hover:border-teal-300 hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-500">
                  <ChildCircle name={c.firstName} gestures={gestures} size={80} />
                  <span className="max-w-full truncate text-sm font-medium text-ink" dir="auto">{c.firstName}</span>
                  <span className="text-xs text-ink-muted">{gestures.length ? t.gestures.count(gestures.filter((g) => g.done).length, gestures.length) : "—"}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

/** One child: what looks after them now, the last observation, the week in faces, and where to go. */
function ChildToday({ link, overview, loading, onChange }: { link: ChildLink; overview: Overview | null | undefined; loading: boolean; onChange: () => void }) {
  const { t, lang } = useFamilyCopy();
  if (!overview) return loading ? <div aria-hidden className={cn(skeletonClass, "h-[30rem]")} /> : null;
  const p = overview.access.permissions;
  const last = overview.lastCheckin;
  const href = `/family/children/${link.childId}`;
  const tabs = visibleTabs(p).filter((k) => k !== "today");
  const gestures = protectionGestures(overview);
  const done = gestures.filter((g) => g.done).length;
  const meta = [link.age !== null ? t.overview.ageYears(link.age) : null, overview.child.track ? `${t.overview.carePath}: ${overview.child.track}` : null, overview.clinician ? `${t.overview.clinician}: ${overview.clinician.name}` : null].filter(Boolean);

  return (
    <Card className="space-y-6">
      <div className="flex min-w-0 items-center gap-4">
        <ChildCircle name={link.firstName} gestures={gestures} size={64} />
        <div className="min-w-0">
          <h2 className="truncate text-[1.375rem] font-medium leading-tight tracking-[-0.02em] text-ink rtl:tracking-normal" dir="auto">{link.firstName}</h2>
          <p className="mt-0.5 text-sm text-ink-muted">{meta.join(" · ")}</p>
        </div>
      </div>

      {link.autonomous && <AutonomousPanel link={link} onChange={onChange} />}

      <div className="grid gap-6 xl:grid-cols-2">
        {gestures.length > 0 && (
          <div className="min-w-0">
            <h3 className="text-sm font-medium text-ink" dir="auto">{t.gestures.title(link.firstName ?? "")}</h3>
            <p className="mb-3 mt-0.5 text-xs text-ink-muted">{done === gestures.length ? t.gestures.all : t.gestures.some}</p>
            <GestureList gestures={gestures} autonomous={link.status !== "ACTIVE"} href={(g) => `${href}?tab=${g.tab}`} />
          </div>
        )}
        <div className="fam-inset min-w-0 p-4">
          <p className="mb-4 text-sm font-medium text-ink">
            {last ? t.dash.lastFrom(formatDay(last.date.slice(0, 10), lang, { weekday: "long", day: "numeric", month: "short" })) : t.overview.none}
          </p>
          <div className="grid grid-cols-2 gap-x-3 gap-y-5 sm:grid-cols-4 xl:grid-cols-2">
            {RINGS.map(({ field, icon: Icon }) => {
              const v = last?.[field] ?? null;
              const label = t.checkin.fields[field];
              return (
                <div key={field} className="flex flex-col items-center gap-1.5 text-center">
                  <ScoreRing value={v === null ? null : v * 2} display={v === null ? undefined : `${v}/5`} label={label} size={64} stroke={6} icon={<Icon className="size-5" aria-hidden />} />
                  <div>
                    <p className="text-sm leading-snug text-ink">{label}</p>
                    <p className="text-xs text-ink-muted">{v === null ? (last ? t.checkin.unknown : "—") : t.checkin.levels[v - 1]}</p>
                  </div>
                </div>
              );
            })}
          </div>
          {last?.sleepHours != null && <p className="mt-4 text-center text-xs text-ink-muted">{t.checkin.fields.sleepHours}: <span dir="ltr" className="tabular-nums text-ink">{last.sleepHours} h</span></p>}
        </div>
      </div>

      {p.canCheckin && (
        <div className="border-t border-line pt-5">
          <div className="mb-3 flex items-baseline justify-between gap-3">
            <h3 className="text-sm font-medium text-ink">{t.dash.week}</h3>
            <p className="text-xs tabular-nums text-ink-muted">{t.week.count(overview.last7Days.checkins)}</p>
          </div>
          <WeekStrip childId={link.childId} version={last?.updatedAt} bare />
          {overview.childLastSelfCheckin && <p className="mt-3 text-xs text-ink-muted">{t.overview.childAnswered}: <span className="text-ink">{formatDay(overview.childLastSelfCheckin.slice(0, 10), lang)}</span></p>}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2 border-t border-line pt-5">
        {(p.canCheckin || p.canJournal) && (
          <Link href={href} className={buttonClass("primary")}>
            {p.canCheckin && !overview.todayRecorded ? t.dash.record(link.firstName ?? "") : t.dash.open(link.firstName ?? "")}<ArrowRight aria-hidden className="rtl:-scale-x-100" />
          </Link>
        )}
        {tabs.map((k) => {
          const Icon = SHORTCUT_ICON[k] ?? Sparkles;
          return (
            <Link key={k} href={`${href}?tab=${k}`} className={cn(choiceClass(false), "gap-2")}>
              <Icon className="size-4" aria-hidden />{t.tabs[k]}
            </Link>
          );
        })}
      </div>
    </Card>
  );
}

/** The attention card, named for the child it is about (the overview may hold several children). */
function AttentionFor({ name, data }: { name: string | null; data: Overview }) {
  const router = useRouter();
  return <AttentionCard name={name} data={data} tabs={visibleTabs(data.access.permissions)} go={(tab) => router.push(`/family/children/${data.child.id}?tab=${tab}`)} />;
}
/** The parent's own space, from the overview: only whether today's check-in is saved (a child may see this screen). */
function YouCard({ done }: { done: boolean | null }) {
  const { t } = useFamilyCopy();
  return (
    <Card tone="calm">
      <CardTitle icon={UserRound} title={t.dash.you.title} subtitle={t.dash.you.lead} />
      <p className="flex min-h-5 items-center gap-2 text-sm text-ink">
        {done !== null && (done ? <CheckCircle2 className="size-4 text-sage-700" aria-hidden /> : <Clock className="size-4 text-teal-700" aria-hidden />)}
        {done === null ? null : done ? t.dash.you.done : t.dash.you.invite}
      </p>
      <Link href="/family?view=me" className={cn(buttonClass("secondary"), "mt-4")}>{t.dash.you.open}<ArrowRight aria-hidden className="rtl:-scale-x-100" /></Link>
    </Card>
  );
}

const WITHDRAWABLE: ChildLink["status"][] = ["DRAFT", "PENDING_REVIEW", "APPROVED", "REJECTED"];

/** Where a request stands on the way to an open space (REJECTED is back at the first step; REVOKED has no path). */
const STEP: Record<ChildLink["status"], number> = { DRAFT: 0, REJECTED: 0, PENDING_REVIEW: 1, APPROVED: 2, ACTIVE: 3, SUSPENDED: 3, REVOKED: -1, AUTONOMOUS: 3 };

/** A child used with no clinician: the calm notice, the reason of a refused request, and the way to connect a clinician later. */
function AutonomousPanel({ link, onChange }: { link: ChildLink; onChange: () => void }) {
  const { t } = useFamilyCopy();
  const [connecting, setConnecting] = useState(false);
  const formRef = useRef<HTMLDivElement>(null);
  // A request sent from autonomy has its own card (the request card); only the link with no clinician offers to connect.
  const alone = connectOffered(link.status);
  useEffect(() => { if (connecting) formRef.current?.focus(); }, [connecting]);
  if (!alone && !link.decisionReason) return null;
  return (
    <section className="space-y-3">
      {alone && <Notice kind="info">{t.autonomous.notice}</Notice>}
      {link.decisionReason && <Notice kind="info">{t.autonomous.refused(link.decisionReason)}</Notice>}
      {alone && (connecting ? (
        <div ref={formRef} tabIndex={-1} className="space-y-4 outline-none">
          <SubmitRequest link={link} onDone={onChange} note={t.autonomous.connectLead} />
          <SecondaryButton onClick={() => setConnecting(false)}>{t.autonomous.back}</SecondaryButton>
        </div>
      ) : (
        <SecondaryButton onClick={() => setConnecting(true)}>{t.autonomous.connect}</SecondaryButton>
      ))}
    </section>
  );
}

function RequestSteps({ status }: { status: ChildLink["status"] }) {
  const { t } = useFamilyCopy();
  const at = STEP[status];
  if (at < 0) return null;
  return (
    <ol aria-label={t.home.stepsLabel} className="grid grid-cols-4 gap-1.5">
      {t.home.steps.map((label, i) => (
        <li key={label} aria-current={i === at ? "step" : undefined} className="min-w-0">
          <span aria-hidden className={cn("block h-1 rounded-full", i <= at ? (status === "REJECTED" ? "bg-rose-300" : status === "SUSPENDED" ? "bg-gold-300" : "bg-teal-600") : "bg-teal-100")} />
          <span className={cn("mt-1.5 block truncate text-xs", i === at ? "font-medium text-ink" : "text-ink-subtle")}>{label}</span>
        </li>
      ))}
    </ol>
  );
}

/** A request that is not open yet: where it stands and its one next step (send, review, or wait). */
function RequestCard({ link, onChange }: { link: ChildLink; onChange: () => void }) {
  const { t } = useFamilyCopy();
  const form = link.status === "DRAFT" || link.status === "REJECTED" ? <RouteChoice link={link} onDone={onChange} />
    : link.status === "APPROVED" ? <ReviewAccess link={link} onDone={onChange} /> : null;
  return (
    <Card>
      <div className={cn("grid gap-6", form && "lg:grid-cols-2 lg:gap-x-0")}>
        <div className={cn("flex min-w-0 flex-col gap-4", form && "lg:pe-6")}>
          <div className="flex items-start justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <span aria-hidden className="lm-avatar inline-flex size-11 shrink-0 items-center justify-center rounded-full text-base">{initialOf(link.firstName)}</span>
              <div className="min-w-0">
                <h3 className="truncate text-lg leading-tight text-ink" dir="auto">{link.firstName}</h3>
                <p className="text-sm text-ink-muted">{link.age !== null ? `${t.overview.ageYears(link.age)} · ` : ""}{t.relationship[link.relationship]}</p>
              </div>
            </div>
            <Badge tone={STATUS_BADGE[link.status]} className="shrink-0">{t.status[link.status]}</Badge>
          </div>
          <RequestSteps status={link.status} />
          <p className="text-sm leading-relaxed text-ink-muted">{t.statusHelp[link.status]}</p>
          {link.decisionReason && <p className="fam-inset p-3 text-sm text-ink-muted" dir="auto">“{link.decisionReason}”</p>}
          {/* Cancelling a request that has not opened yet. Once ACTIVE, access is ended in Settings instead. */}
          {WITHDRAWABLE.includes(link.status) && <WithdrawRequest link={link} onDone={onChange} label={t.home.withdraw} confirmText={link.autonomous ? t.autonomous.endConfirm : t.home.withdrawConfirm} />}
        </div>
        {form && <div className="min-w-0 lg:border-s lg:border-line/70 lg:ps-6">{form}</div>}
      </div>
    </Card>
  );
}

function AddChild({ onDone, onCancel }: { onDone: () => void; onCancel: () => void }) {
  const failureText = useFailureText();
  const { t } = useFamilyCopy();
  const [form, setForm] = useState({ firstName: "", birthDate: "", relationship: "MOTHER" as Relationship, legal: false, terms: false, verification: "" });
  const [error, setError] = useState("");
  const [unverified, setUnverified] = useState(false);
  const [busy, setBusy] = useState(false);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.firstName.trim() || !form.birthDate) return setError(t.addChild.errors.required);
    if (!form.terms) return setError(t.addChild.errors.terms);
    setBusy(true);
    setError("");
    try {
      await familyApi.addChild({ firstName: form.firstName.trim(), birthDate: form.birthDate, relationship: form.relationship, isLegalRepresentative: form.legal, verificationNote: form.verification.trim() || undefined, termsVersion: FAMILY_TERMS_VERSION });
      onDone();
    } catch (err) {
      if (errorKind(err) === "unverified") setUnverified(true);
      else setError(errorKind(err) === "adult" ? t.addChild.errors.adult : failureText(err, t.error));
    } finally {
      setBusy(false);
    }
  };
  return (
    <Card>
      <form onSubmit={submit} className="space-y-5">
        <div className="space-y-1.5">
          <h2 className="text-lg font-medium">{t.addChild.title}</h2>
          <p className="text-sm text-ink-muted">{t.addChild.note}</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm font-medium">{t.addChild.firstName}<input className={inputClass} value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} /></label>
          <label className="block text-sm font-medium">{t.addChild.birthDate}<input type="date" className={inputClass} value={form.birthDate} max={new Date().toISOString().slice(0, 10)} onChange={(e) => setForm({ ...form, birthDate: e.target.value })} /></label>
        </div>
        <label className="block text-sm font-medium">{t.addChild.relationship}
          <select className={inputClass} value={form.relationship} onChange={(e) => setForm({ ...form, relationship: e.target.value as Relationship })}>
            {RELATIONSHIPS.map((r) => <option key={r} value={r}>{t.relationship[r]}</option>)}
          </select>
        </label>
        <label className={checkRowClass}>
          <input type="checkbox" className="mt-0.5 size-4 shrink-0 accent-teal-700" checked={form.legal} onChange={(e) => setForm({ ...form, legal: e.target.checked })} />{t.addChild.legalRep}
        </label>
        <label className={checkRowClass}>
          <input type="checkbox" className="mt-0.5 size-4 shrink-0 accent-teal-700" checked={form.terms} onChange={(e) => setForm({ ...form, terms: e.target.checked })} />{t.addChild.terms}
        </label>
        <label className="block text-sm font-medium">{t.addChild.verification}
          <textarea className={inputClass} rows={2} maxLength={1000} value={form.verification} onChange={(e) => setForm({ ...form, verification: e.target.value })} />
          <span className="mt-1 block text-xs font-normal text-ink-muted">{t.addChild.verificationHint}</span>
        </label>
        {error && <Notice kind="error">{error}</Notice>}
        {unverified && <VerifyToUseNotice audience="parent" />}
        <div className="flex flex-wrap gap-2">
          <PrimaryButton type="submit" disabled={busy}>{t.addChild.save}</PrimaryButton>
          <SecondaryButton type="button" onClick={onCancel}>{t.addChild.cancel}</SecondaryButton>
        </div>
      </form>
    </Card>
  );
}

/** After registering: with a clinician (send the request) or without one (start alone). */
function RouteChoice({ link, onDone }: { link: ChildLink; onDone: () => void }) {
  const { t } = useFamilyCopy();
  const [route, setRoute] = useState<"clinician" | "autonomous" | null>(null);
  if (route === "clinician") return <div className="space-y-4"><SubmitRequest link={link} onDone={onDone} /><SecondaryButton onClick={() => setRoute(null)}>{t.autonomous.back}</SecondaryButton></div>;
  if (route === "autonomous") return <div className="space-y-4"><StartAutonomous link={link} onDone={onDone} /><SecondaryButton onClick={() => setRoute(null)}>{t.autonomous.back}</SecondaryButton></div>;
  return (
    <div className="space-y-3 border-t border-line pt-4 lg:border-t-0 lg:pt-0">
      <h3 className="text-sm font-semibold">{t.autonomous.choose}</h3>
      <div className="flex flex-wrap gap-2">
        <SecondaryButton onClick={() => setRoute("clinician")}>{t.autonomous.withClinician}</SecondaryButton>
        <SecondaryButton onClick={() => setRoute("autonomous")}>{t.autonomous.withoutClinician}</SecondaryButton>
      </div>
    </div>
  );
}

/** The two consents an autonomous parent gives: no clinician-sharing consent is asked. */
function StartAutonomous({ link, onDone }: { link: ChildLink; onDone: () => void }) {
  const failureText = useFailureText();
  const { t } = useFamilyCopy();
  const [consents, setConsents] = useState([false, false]);
  const [error, setError] = useState("");
  const [unverified, setUnverified] = useState(false);
  const [busy, setBusy] = useState(false);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!consents.every(Boolean)) return setError(t.submit.errors.consents);
    setBusy(true);
    setError("");
    setUnverified(false);
    try {
      await familyApi.startAutonomous(link.childId);
      // The SOS kit of the new space is cached now, so the emergency numbers work offline from the start.
      await refreshKits();
      onDone();
    } catch (err) {
      if (errorKind(err) === "unverified") setUnverified(true);
      else setError(errorKind(err) === "legal" ? t.submit.errors.legal : failureText(err, t.error));
    } finally {
      setBusy(false);
    }
  };
  return (
    <form onSubmit={submit} className="space-y-4 border-t border-line pt-4 lg:border-t-0 lg:pt-0">
      <h3 className="text-sm font-semibold">{t.autonomous.start}</h3>
      <p className="text-sm leading-relaxed text-ink-muted">{t.autonomous.withoutLead}</p>
      <div className="space-y-2">
        {t.autonomous.withoutConsents.map((label, i) => (
          <label key={label} className={checkRowClass}>
            <input type="checkbox" className="mt-0.5 size-4 shrink-0 accent-teal-700" checked={consents[i]} onChange={(e) => setConsents((c) => c.map((v, j) => (j === i ? e.target.checked : v)))} />{label}
          </label>
        ))}
      </div>
      {!link.isLegalRepresentative && <Notice kind="info">{t.submit.errors.legal}</Notice>}
      {error && <Notice kind="error">{error}</Notice>}
      {unverified && <VerifyToUseNotice audience="parent" />}
      <PrimaryButton type="submit" disabled={busy}>{t.autonomous.start}</PrimaryButton>
    </form>
  );
}

function SubmitRequest({ link, onDone, note }: { link: ChildLink; onDone: () => void; note?: string }) {
  const failureText = useFailureText();
  const { t } = useFamilyCopy();
  const [email, setEmail] = useState("");
  const [consents, setConsents] = useState([false, false, false]);
  const [error, setError] = useState("");
  const [unverified, setUnverified] = useState(false);
  const [busy, setBusy] = useState(false);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!consents.every(Boolean)) return setError(t.submit.errors.consents);
    setBusy(true);
    setError("");
    try {
      await familyApi.submit(link.childId, email.trim(), FAMILY_CONSENT_VERSION);
      onDone();
    } catch (err) {
      const kind = errorKind(err);
      if (kind === "unverified") setUnverified(true);
      else setError(kind === "clinician" ? t.submit.errors.clinician : kind === "legal" ? t.submit.errors.legal : kind === "consent" ? t.submit.errors.consents : failureText(err, t.error));
    } finally {
      setBusy(false);
    }
  };
  return (
    <form onSubmit={submit} className="space-y-4 border-t border-line pt-4 lg:border-t-0 lg:pt-0">
      <h3 className="text-sm font-semibold">{t.submit.title}</h3>
      {note && <Notice kind="info">{note}</Notice>}
      <label className="block text-sm font-medium">{t.submit.clinicianEmail}
        <input type="email" dir="ltr" required className={inputClass} value={email} onChange={(e) => setEmail(e.target.value)} />
        <span className="mt-1 block text-xs font-normal text-ink-muted">{t.submit.clinicianHint}</span>
      </label>
      <div className="space-y-2">
        {t.submit.consents.map((label, i) => (
          <label key={label} className={checkRowClass}>
            <input type="checkbox" className="mt-0.5 size-4 shrink-0 accent-teal-700" checked={consents[i]} onChange={(e) => setConsents((c) => c.map((v, j) => (j === i ? e.target.checked : v)))} />{label}
          </label>
        ))}
      </div>
      {!link.isLegalRepresentative && <Notice kind="info">{t.submit.errors.legal}</Notice>}
      {error && <Notice kind="error">{error}</Notice>}
      {unverified && <VerifyToUseNotice audience="parent" />}
      <PrimaryButton type="submit" disabled={busy}>{t.submit.send}</PrimaryButton>
    </form>
  );
}

/** The parent accepts the access exactly as the clinician granted it (the version they are looking at). */
function ReviewAccess({ link, onDone }: { link: ChildLink; onDone: () => void }) {
  const failureText = useFailureText();
  const { t } = useFamilyCopy();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const accept = async () => {
    setBusy(true);
    setError("");
    try {
      await familyApi.activate(link.childId, link.version);
      onDone();
    } catch (err) {
      setError(errorKind(err) === "stale" ? t.review.stale : failureText(err, t.error));
      if (errorKind(err) === "stale") onDone();
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="space-y-4 border-t border-line pt-4 lg:border-t-0 lg:pt-0">
      <div className="space-y-1">
        <h3 className="text-sm font-semibold">{t.review.title}</h3>
        <p className="text-sm text-ink-muted">{t.review.lead}</p>
      </div>
      <ul className="grid gap-2 text-sm sm:grid-cols-2">
        {PERMISSIONS.map((p) => {
          // The clinician's grant: a request sent from autonomy shows the grant, not the autonomous permissions.
          const on = grantedOf(link)?.[p] === true;
          return (
            <li key={p} className="flex items-center justify-between gap-2 fam-inset px-3 py-2">
              <span>{t.permission[p]}</span>
              <Badge tone={on ? "sage" : "neutral"}>{on ? t.allowed : t.notAllowed}</Badge>
            </li>
          );
        })}
      </ul>
      {link.clinician && <p className="text-sm">{t.overview.clinician}: {link.clinician.name}</p>}
      {error && <Notice kind="error">{error}</Notice>}
      <PrimaryButton onClick={accept} disabled={busy}>{t.review.accept}</PrimaryButton>
    </div>
  );
}
