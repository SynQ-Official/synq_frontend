"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState, type ReactNode } from "react";
import { motion } from "framer-motion";
import { ArrowRight, BedDouble, ClipboardList, FileText, Headphones, History, ShieldCheck, Sparkles, TrendingUp, TriangleAlert, type LucideIcon } from "lucide-react";
import { CareCoverageBanner } from "@/components/shared/CareCoverageBanner";
import { familyApi, type Overview } from "@/lib/family/api";
import { clinicianFollows, hasOpenSpace, protectionGestures, visibleTabs, type FamilyTab } from "@/lib/family/logic";
import { EASE_OUT } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { CareToday, ChildHistory, ChildProgress, RecentNotes } from "./ChildRecords";
import { ChildResources, ChildSafety, ChildSuggestions } from "./ChildSupport";
import { ChildRoom } from "./ChildRoom";
import { ClinicalReport } from "./ClinicalReport";
import { ChildOrientation } from "./ChildOrientation";
import { AutonomousSpace, Card, ChildCircle, GestureList, IconTile, LoadError, Notice, SectionHeading, skeletonClass, SubTabs, useFamilyCopy, useLoad } from "./ui";
import { EmergencyNumbers } from "@/components/help/EmergencyNumbers";
import { SmartAudio, TonightCard } from "./ParentFlow";

const TAB_ICON: Record<FamilyTab, LucideIcon> = { today: ClipboardList, space: BedDouble, progress: TrendingUp, crisis: ShieldCheck };

/** Where each address of the former tabs leads now (bookmarks and links keep working). */
const FORMER: Record<string, FamilyTab> = { overview: "today", checkin: "today", journal: "today", evening: "today", resources: "space", room: "space", safety: "crisis" };

/** A block that settles a beat after the one before it (still under reduced motion: the shell sets MotionConfig). */
function Cell({ index, className, children }: { index: number; className?: string; children: ReactNode }) {
  return (
    <motion.div className={cn("min-w-0", className)} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: EASE_OUT, delay: 0.05 + index * 0.05 }}>
      {children}
    </motion.div>
  );
}

/**
 * One child's space: the care of the day on one page, then the room and resources, progress and the crisis plan. The
 * overview of the child lives on the family overview, so nothing is shown twice. Everything comes from the server for
 * THIS child id (checked against the parent session on every call): switching child reloads everything.
 */
export function ChildSpace({ childId }: { childId: string }) {
  const { t } = useFamilyCopy();
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const overview = useLoad(() => familyApi.overview(childId).then((r) => r.data), [childId]);
  const siblings = useLoad(() => familyApi.children().then((r) => r.data.filter((c) => hasOpenSpace(c))), []);
  const [notesVersion, setNotesVersion] = useState(0);

  if (overview.error) return <LoadError error={overview.error} retry={overview.reload} />;
  if (!overview.data) return <SpaceSkeleton label={t.loading} />;
  const data = overview.data;
  const tabs = visibleTabs(data.access.permissions);
  const raw = params.get("tab") ?? "today";
  const asked = (FORMER[raw] ?? raw) as FamilyTab;
  const tab: FamilyTab = tabs.includes(asked) ? asked : "today";
  const go = (next: FamilyTab) => router.replace(`${pathname}?tab=${next}`, { scroll: false });
  const goView = (view: string) => router.replace(`${pathname}?tab=${tab}&view=${view}`, { scroll: false });
  const { canCheckin, canJournal, canViewResources } = data.access.permissions;
  const allowNoise = data.child.track === "ADHD";
  // Clinical views (coverage, sounds) belong to an ACTIVE link only; an autonomous child gets the calm notice instead.
  const follows = clinicianFollows(data.access.status);
  const autonomous = data.access.status !== "ACTIVE";

  return (
    <AutonomousSpace.Provider value={autonomous}><div className="space-y-6 lg:space-y-7">
      <ChildHeader data={data} childId={childId} siblings={siblings.data ?? []} onSwitch={(id) => router.push(`/family/children/${id}`)} />
      {data.access.status === "AUTONOMOUS" && <Notice kind="info">{t.autonomous.notice}</Notice>}
      {follows && <ChildCareCoverage key={childId} childId={childId} />}

      {/* The four parts of the child's space stay within reach while scrolling a long page. */}
      <nav aria-label={data.child.firstName ?? t.nav.spaces} className="sticky top-0 z-20 -mx-4 overflow-x-auto bg-[#f8fbfb]/90 px-4 py-2 backdrop-blur sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
        <ul className="fam-card flex w-max min-w-full gap-1 p-1.5 sm:min-w-0">
          {tabs.map((key) => {
            const Icon = TAB_ICON[key];
            const active = tab === key;
            return (
              <li key={key} className="flex-1">
                <button type="button" onClick={() => go(key)} aria-current={active ? "page" : undefined}
                  className={cn("inline-flex min-h-11 w-full items-center justify-center gap-2 whitespace-nowrap rounded-xl px-4 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-500",
                    active ? "bg-teal-700 text-white shadow-sm" : "text-ink-soft hover:bg-teal-50 hover:text-ink")}>
                  <Icon aria-hidden className="size-4 shrink-0" />{t.tabs[key]}
                </button>
              </li>
            );
          })}
        </ul>
      </nav>
      {tab === "today" && (
        <div className="space-y-6">
          {data.attention.length > 0 && <Cell index={0}><AttentionCard data={data} tabs={tabs} go={go} /></Cell>}
          <div className="grid items-start gap-5 lg:grid-cols-12 lg:gap-6">
            <Cell index={1} className="lg:col-span-8">
              <div className="mb-4"><SectionHeading title={t.care.title} lead={t.care.lead} /></div>
              <CareToday childId={childId} canCheckin={canCheckin} canJournal={canJournal} onSaved={() => { overview.reload(); setNotesVersion((n) => n + 1); }} />
            </Cell>
            <div className="grid min-w-0 gap-5 lg:col-span-4 lg:gap-6">
              {canViewResources && <Cell index={2}><TonightCard childId={childId} version={data.lastCheckin?.updatedAt} /></Cell>}
              {canJournal && <Cell index={3}><RecentNotes childId={childId} version={notesVersion} /></Cell>}
            </div>
          </div>
          {data.access.permissions.canUseGuidance && <Cell index={4}><ChildOrientation childId={childId} /></Cell>}
        </div>
      )}
      {tab === "space" && <SpaceViews childId={childId} allowNoise={allowNoise} sounds={follows} view={params.get("view")} onView={goView} />}
      {tab === "progress" && <ProgressViews childId={childId} firstName={data.child.firstName} canCheckin={canCheckin} view={params.get("view")} onView={goView} />}
      {tab === "crisis" && <ChildSafety childId={childId} />}
    </div></AutonomousSpace.Provider>
  );
}

type ViewProps = { childId: string; view: string | null; onView: (view: string) => void };

/** Space and resources, one subject at a time: the room, the ideas and documents, the quiet moments. */
function SpaceViews({ childId, allowNoise, sounds, view, onView }: ViewProps & { allowNoise: boolean; sounds: boolean }) {
  const { t } = useFamilyCopy();
  const items = [
    { key: "room", label: t.views.room, icon: BedDouble },
    { key: "ideas", label: t.views.ideas, icon: Sparkles },
    { key: "calm", label: t.views.calm, icon: Headphones },
  ];
  const current = items.find((i) => i.key === view)?.key ?? "room";
  return (
    <div className="space-y-5">
      <SubTabs label={t.tabs.space} items={items} value={current} onChange={onView} />
      {current === "room" && <ChildRoom childId={childId} allowNoise={allowNoise} />}
      {current === "ideas" && <><ChildSuggestions childId={childId} /><ChildResources childId={childId} /></>}
      {current === "calm" && (
        <div className="grid items-start gap-5 lg:grid-cols-2">
          <TonightCard childId={childId} />
          {sounds && <SmartAudio childId={childId} allowNoise={allowNoise} />}
        </div>
      )}
    </div>
  );
}

/** Looking back, one subject at a time: the trends, the days one week at a time, the report for the visit. */
function ProgressViews({ childId, firstName, canCheckin, view, onView }: ViewProps & { firstName: string | null; canCheckin: boolean }) {
  const { t } = useFamilyCopy();
  const items = [
    { key: "trends", label: t.views.trends, icon: TrendingUp },
    ...(canCheckin ? [{ key: "days", label: t.care.history, icon: History }] : []),
    { key: "report", label: t.report.title, icon: FileText },
  ];
  const current = items.find((i) => i.key === view)?.key ?? "trends";
  return (
    <div className="space-y-5">
      <SubTabs label={t.tabs.progress} items={items} value={current} onChange={onView} />
      {current === "trends" && <ChildProgress childId={childId} />}
      {current === "days" && <ChildHistory childId={childId} />}
      {current === "report" && <ClinicalReport childId={childId} firstName={firstName} />}
    </div>
  );
}

/** Who the child is and what looks after them now: their circle, care path, clinician, and the gestures still open. */
/** The child's clinician away and who covers, when there is one. A failed read shows nothing and breaks nothing. */
function ChildCareCoverage({ childId }: { childId: string }) {
  const { lang } = useFamilyCopy();
  const coverage = useLoad(() => familyApi.careCoverage(childId), [childId]);
  return <CareCoverageBanner coverage={coverage.data} language={lang} surface="family" />;
}

function ChildHeader({ data, childId, siblings, onSwitch }: { data: Overview; childId: string; siblings: { childId: string; firstName: string | null }[]; onSwitch: (id: string) => void }) {
  const { t } = useFamilyCopy();
  const gestures = protectionGestures(data);
  const done = gestures.filter((g) => g.done).length;
  const meta = [
    data.child.age !== null ? t.overview.ageYears(data.child.age) : null,
    data.child.track ? `${t.overview.carePath}: ${data.child.track}` : t.overview.noCarePath,
    data.clinician ? `${t.overview.clinician}: ${data.clinician.name}` : null,
  ].filter(Boolean);
  return (
    <header className="fam-band grid gap-5 p-5 sm:p-7 lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] lg:items-center">
      <div className="flex min-w-0 items-center gap-4 sm:gap-5">
        <ChildCircle name={data.child.firstName} gestures={gestures} size={88} />
        <div className="min-w-0">
          <h1 className="break-words text-[clamp(1.75rem,1.2rem+1.6vw,2.5rem)] font-medium leading-[1.1] tracking-[-0.025em] text-ink rtl:tracking-normal" dir="auto">{data.child.firstName}</h1>
          <p className="mt-1.5 text-sm text-ink-muted">{meta.join(" · ")}</p>
          {siblings.length > 1 && (
            <label className="mt-3 block text-sm">
              <span className="sr-only">{t.nav.spaces}</span>
              <select className="min-h-11 rounded-full border border-line-strong bg-white px-4 text-sm font-medium" value={childId} onChange={(e) => onSwitch(e.target.value)}>
                {siblings.map((c) => <option key={c.childId} value={c.childId}>{c.firstName}</option>)}
              </select>
            </label>
          )}
        </div>
      </div>
      {gestures.length > 0 && (
        <div className="min-w-0 rounded-2xl border border-line bg-white/80 p-3">
          <h2 className="px-1 text-sm font-medium text-ink">{done === gestures.length ? t.gestures.all : t.gestures.count(done, gestures.length)}</h2>
          <div className="mt-2"><GestureList gestures={gestures} autonomous={data.access.status !== "ACTIVE"} href={(g) => `/family/children/${childId}?tab=${g.tab}`} /></div>
        </div>
      )}
    </header>
  );
}

/** What needs the parent's attention, first: an open crisis note, or a safety plan without an emergency number. */
export function AttentionCard({ data, tabs, go, name }: { data: Overview; tabs: FamilyTab[]; go?: (tab: FamilyTab) => void; name?: string | null }) {
  const { t, lang } = useFamilyCopy();
  const crisis = data.attention.find((a) => a.code === "CRISIS_NOTE_OPEN");
  const canFix = !crisis && !!go && tabs.includes("crisis") && data.attention.some((a) => a.code === "SAFETY_PLAN_NO_EMERGENCY_NUMBER");
  return (
    <Card tone={crisis ? "danger" : "warn"} className="flex flex-wrap items-start gap-3 sm:flex-nowrap sm:items-center">
      <IconTile icon={TriangleAlert} tone={crisis ? "rose" : "amber"} className="bg-white" />
      <div className="min-w-0 flex-1">
        <h2 className="text-sm font-semibold text-ink">{t.overview.attention}{name ? <> · <span dir="auto">{name}</span></> : null}</h2>
        <ul className="mt-0.5 space-y-0.5 text-sm text-ink-soft">
          {data.attention.map((a) => (
            <li key={a.code}>{a.code === "CRISIS_NOTE_OPEN" && data.access.status !== "ACTIVE" && a.data?.careTeamAlerted !== true ? <><span>{t.autonomous.nobody}</span><EmergencyNumbers language={lang} headingLevel={3} /></> : a.code === "CRISIS_NOTE_OPEN" ? t.overview.crisisOpen(a.data?.careTeamAlerted === true) : a.code === "SAFETY_PLAN_NO_EMERGENCY_NUMBER" ? t.overview.noEmergencyNumber : a.code}</li>
          ))}
        </ul>
      </div>
      {canFix && (
        <button type="button" onClick={() => go!("crisis")} className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full bg-white px-4 text-sm font-medium text-gold-700 shadow-sm hover:bg-gold-50">
          {t.tabs.crisis}<ArrowRight aria-hidden className="size-4 rtl:-scale-x-100" />
        </button>
      )}
    </Card>
  );
}
function SpaceSkeleton({ label }: { label: string }) {
  return (
    <div className="space-y-6" aria-busy aria-label={label}>
      <div className="flex items-center gap-4"><div className={cn(skeletonClass, "size-16 rounded-full")} /><div className="space-y-2"><div className={cn(skeletonClass, "h-4 w-24")} /><div className={cn(skeletonClass, "h-9 w-48")} /></div></div>
      <div className={cn(skeletonClass, "h-14 w-full max-w-xl rounded-full")} />
      <div className="grid gap-6 lg:grid-cols-12">
        <div className={cn(skeletonClass, "h-[36rem] lg:col-span-8")} />
        <div className="space-y-6 lg:col-span-4"><div className={cn(skeletonClass, "h-44")} /><div className={cn(skeletonClass, "h-64")} /></div>
      </div>
    </div>
  );
}
