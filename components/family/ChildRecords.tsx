"use client";

import { EmergencyNumbers } from "@/components/help/EmergencyNumbers";
import { useRef, useState, type FormEvent, type ReactNode } from "react";
import { BookOpen, ChevronLeft, ChevronRight, CloudRain, Eye, HeartPulse, History, MessageCircle, Moon, Pill, Sparkles, TrendingUp, type LucideIcon } from "lucide-react";
import { familyApi, type FamilyNote, type MedicationAnswer, type ObsField, type Observation } from "@/lib/family/api";
import { dayLabel, emptyCheckinForm, errorKind, fromObservation, groupByDay, isEmptyCheckin, localDate, toCheckinInput, type CheckinForm } from "@/lib/family/logic";
import { cn } from "@/lib/utils";
import { Badge, Card, CardTitle, choiceClass, Empty, useAutonomousSpace, inputClass, LoadError, Notice, PrimaryButton, SecondaryButton, skeletonClass, StatTile, useFamilyCopy, useLoad } from "./ui";
import { ChildRoutine } from "./ChildRoutine";
import { Face, ScaleChoice } from "./Faces";
import { MEDICATIONS, Question, scale } from "./ParentFlow";
import { useFailureText } from "@/lib/forms/useFailureText";

const DAY_SCALES = ["mood", "energy", "focus", "transitions"] as const;
const COUNTED: ObsField[] = ["mood", "energy", "focus", "transitions", "sleepQuality", "sleepHours"];
const CHILD_NOTE_MAX = 6000;
const PAGE_DAYS = 7;
const CHILD_PROMPT_ICONS = [Sparkles, CloudRain, MessageCircle];
const DIFFICULTIES = ["transitions", "sleep", "focus", "conflict", "school", "routine", "mood-change", "unusual-experiences", "other"];
const BEHAVIORS = ["calm", "restless", "withdrawn", "irritable", "tearful", "outburst", "hard-to-wake", "unusual-ideas", "other"];

function Chips({ options, value, onChange, labels }: { options: string[]; value: string[]; onChange: (v: string[]) => void; labels: Record<string, string> }) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((o) => {
        const on = value.includes(o);
        return <button key={o} type="button" aria-pressed={on} onClick={() => onChange(on ? value.filter((x) => x !== o) : [...value, o])} className={choiceClass(on)}>{labels[o] ?? o}</button>;
      })}
    </div>
  );
}

function SourcePicker({ value, onChange }: { value: "OBSERVED" | "REPORTED_BY_CHILD"; onChange: (v: "OBSERVED" | "REPORTED_BY_CHILD") => void }) {
  const { t } = useFamilyCopy();
  return (
    <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-muted">
      {(["OBSERVED", "REPORTED_BY_CHILD"] as const).map((s) => (
        <label key={s} className="inline-flex min-h-8 items-center gap-1.5">
          <input type="radio" className="accent-teal-700" checked={value === s} onChange={() => onChange(s)} /> {s === "OBSERVED" ? t.checkin.sourceObserved : t.checkin.sourceChild}
        </label>
      ))}
    </div>
  );
}

/** One part of the day's form: an icon tile and a title, then its questions. */
function Part({ icon: Icon, title, children }: { icon: LucideIcon; title: string; children: ReactNode }) {
  return (
    <Card>
      <CardTitle icon={Icon} title={title} />
      {children}
    </Card>
  );
}
// ---------------------------------------------------------------- care today: the whole day on one page
/**
 * The day's care as one form: the observation (day, night, treatment, what was noticed) and a note for the care team.
 * The check-in and the evening answers are the same day row on the server, which updates only the fields sent.
 */
export function CareToday({ childId, canCheckin, canJournal, onSaved }: { childId: string; canCheckin: boolean; canJournal: boolean; onSaved: () => void }) {
  const today = localDate();
  const saved = useLoad(() => (canCheckin ? familyApi.checkins(childId, today, today).then((r) => r.data.parent[0] ?? null) : Promise.resolve(null)), [childId, today, canCheckin]);
  // A save can change today's routine: the routine card reloads with it.
  const [routineVersion, setRoutineVersion] = useState(0);
  if (saved.error) return <LoadError error={saved.error} retry={saved.reload} />;
  if (saved.data === undefined) return <div aria-hidden className={cn(skeletonClass, "h-[44rem]")} />;
  return (
    <>
      <CareForm key={childId} childId={childId} saved={saved.data} canCheckin={canCheckin} canJournal={canJournal} onSaved={() => { setRoutineVersion((n) => n + 1); onSaved(); }} />
      <ChildRoutine key={`${childId}:${routineVersion}`} childId={childId} canCheckin={canCheckin} />
    </>
  );
}

function CareForm({ childId, saved, canCheckin, canJournal, onSaved }: { childId: string; saved: Observation | null; canCheckin: boolean; canJournal: boolean; onSaved: () => void }) {
  const failureText = useFailureText();
  const { t } = useFamilyCopy();
  const autonomous = useAutonomousSpace();
  const [form, setForm] = useState<CheckinForm>(() => (saved ? fromObservation(saved) : emptyCheckinForm()));
  const [medication, setMedication] = useState<MedicationAnswer | null | undefined>(saved?.medication ?? undefined);
  const [crisis, setCrisis] = useState<number | null | undefined>(saved?.crisisIntensity ?? undefined);
  const [note, setNote] = useState("");
  const [recorded, setRecorded] = useState(!!saved);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  const [lastNote, setLastNote] = useState<FamilyNote | null>(null);
  const noteRef = useRef<HTMLTextAreaElement>(null);
  const setField = (f: ObsField, patch: Partial<CheckinForm[ObsField]>) => setForm((s) => ({ ...s, [f]: { ...s[f], ...patch } }));
  const answered = COUNTED.filter((f) => form[f].value !== null).length + (medication != null ? 1 : 0) + (crisis != null ? 1 : 0);

  const save = async (e: FormEvent) => {
    e.preventDefault();
    const hasDay = canCheckin && !isEmptyCheckin(form);
    // Treatment or crisis answered without any other observation go through the evening endpoint (the same day row).
    const hasEvening = canCheckin && (crisis !== undefined || (!hasDay && medication !== undefined));
    const text = canJournal ? note.trim() : "";
    if (!hasDay && !hasEvening && !text) return setResult({ kind: "error", text: t.care.empty });
    setBusy(true);
    setResult(null);
    const date = localDate();
    let dayWritten = false;
    try {
      if (hasDay) {
        await familyApi.saveCheckin(childId, { ...toCheckinInput(form), date, ...(medication !== undefined ? { medication } : {}) });
        dayWritten = true;
      }
      if (hasEvening) await familyApi.saveEvening(childId, { date, sleepQuality: form.sleepQuality.value, medication: medication ?? null, crisisIntensity: crisis ?? null });
    } catch (error) {
      setBusy(false);
      // The observation is saved even when the evening answer is not: the routine must still follow it.
      if (dayWritten) onSaved();
      return setResult({ kind: "error", text: errorKind(error) === "denied" ? t.denied : failureText(error, t.error) });
    }
    if (hasDay || hasEvening) {
      setRecorded(true);
      onSaved();
    }
    if (text) {
      try {
        const { data } = await familyApi.writeNote(childId, text);
        setLastNote(data);
        setNote("");
      } catch (error) {
        setBusy(false);
        return setResult({ kind: "error", text: failureText(error, hasDay || hasEvening ? t.care.noteError : t.error) });
      }
    }
    setBusy(false);
    setResult({ kind: "ok", text: t.care.saved });
  };

  const scaleField = (f: ObsField) => (
    <div key={f} className="min-w-0">
      <ScaleChoice legend={t.checkin.fields[f]} value={form[f].value} onChange={(value) => setField(f, { value })} />
      {form[f].value !== null && <SourcePicker value={form[f].source} onChange={(source) => setField(f, { source })} />}
    </div>
  );

  return (
      <form onSubmit={save} className="space-y-4">
        {canCheckin && (
          <>
            <Part icon={HeartPulse} title={t.care.day}>
              <div className="grid gap-x-8 gap-y-7 md:grid-cols-2">{DAY_SCALES.map(scaleField)}</div>
            </Part>
            <Part icon={Moon} title={t.care.night}>
              <div className="grid gap-x-8 gap-y-7 md:grid-cols-2">
                {scaleField("sleepQuality")}
                <fieldset className="min-w-0 space-y-2.5">
                  <legend className="text-sm font-medium text-ink">{t.checkin.fields.sleepHours}</legend>
                  <div className="flex flex-wrap items-center gap-2">
                    <input type="number" min={0} max={24} step={0.5} inputMode="decimal" aria-label={t.checkin.fields.sleepHours} className={cn(inputClass, "mt-0 w-28 rounded-full text-center")} value={form.sleepHours.value ?? ""}
                      onChange={(e) => setField("sleepHours", { value: e.target.value === "" ? null : Math.min(24, Math.max(0, Number(e.target.value))) })} />
                    <button type="button" aria-pressed={form.sleepHours.value === null} onClick={() => setField("sleepHours", { value: null })} className={choiceClass(form.sleepHours.value === null)}>{t.checkin.unknown}</button>
                  </div>
                  {form.sleepHours.value !== null && <SourcePicker value={form.sleepHours.source} onChange={(source) => setField("sleepHours", { source })} />}
                </fieldset>
              </div>
            </Part>
            <Part icon={Pill} title={t.care.treatment}>
              <div className="grid gap-x-8 gap-y-7 md:grid-cols-2">
                <Question legend={t.evening.medication} options={MEDICATIONS.map((m) => ({ value: m, label: t.evening.medications[m] }))} value={medication} onChange={setMedication} />
                <Question grid legend={t.evening.crisis} options={scale(0, 5)} value={crisis} onChange={setCrisis} />
              </div>
            </Part>
            <Part icon={Eye} title={t.care.noticed}>
              <div className="space-y-6">
                <fieldset className="space-y-2.5"><legend className="text-sm font-medium text-ink">{t.checkin.difficulties}</legend>
                  <Chips options={DIFFICULTIES} value={form.difficulties} onChange={(difficulties) => setForm((s) => ({ ...s, difficulties }))} labels={t.difficulty} />
                </fieldset>
                <fieldset className="space-y-2.5"><legend className="text-sm font-medium text-ink">{t.checkin.behaviors}</legend>
                  <Chips options={BEHAVIORS} value={form.behaviors} onChange={(behaviors) => setForm((s) => ({ ...s, behaviors }))} labels={t.behavior} />
                </fieldset>
              </div>
            </Part>
          </>
        )}
        {canJournal && (
          <Part icon={BookOpen} title={autonomous ? t.autonomous.noteLabel : t.care.note}>
            <p className="-mt-3 mb-3 text-sm text-ink-muted">{autonomous ? t.autonomous.noteHint : t.care.noteHint}</p>
            <PromptChips prompts={autonomous ? [...t.journal.prompts.slice(0, 2), t.autonomous.prompt] : t.journal.prompts} icons={CHILD_PROMPT_ICONS} onPick={(starter) => { setNote((s) => (s.trim() ? `${s.trimEnd()}\n${starter}` : starter)); noteRef.current?.focus(); }} />
            <textarea ref={noteRef} rows={4} maxLength={CHILD_NOTE_MAX} aria-label={autonomous ? t.autonomous.noteLabel : t.care.note} placeholder={t.journal.placeholder} className={cn(inputClass, "mt-3 rounded-2xl")} value={note} onChange={(e) => setNote(e.target.value)} />
            <p className="mt-1.5 text-end text-xs tabular-nums text-ink-subtle">{note.length} / {CHILD_NOTE_MAX}</p>
          </Part>
        )}
        {lastNote?.crisis && <CrisisBanner note={lastNote} />}
        {result && <Notice kind={result.kind}>{result.text}</Notice>}
        {/* Sits above the mobile tab bar: saving is always one tap away, with how far the day is filled. */}
        <div className="fam-card sticky bottom-20 z-10 flex flex-wrap items-center gap-3 py-2.5 pe-2.5 ps-5 lg:bottom-4">
          {canCheckin && (
            <div className="min-w-32 flex-1">
              <p className="text-sm tabular-nums text-ink-muted">{t.care.status(answered, COUNTED.length + 2)}</p>
              <div aria-hidden className="mt-1.5 h-1.5 max-w-xs overflow-hidden rounded-full bg-teal-100">
                <div className="h-full rounded-full bg-sage-700 transition-[width] duration-300" style={{ width: `${(answered / (COUNTED.length + 2)) * 100}%` }} />
              </div>
            </div>
          )}
          <PrimaryButton type="submit" disabled={busy} aria-busy={busy} className="ms-auto">{recorded ? t.care.update : t.care.save}</PrimaryButton>
        </div>
      </form>
  );
}

/** Starter-sentence chips for a note. Shared with the parent's private journal. */
export function PromptChips({ prompts, icons, onPick }: { prompts: { label: string; starter: string }[]; icons: LucideIcon[]; onPick: (starter: string) => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      {prompts.map((p, i) => {
        const Icon = icons[i];
        return (
          <button key={p.label} type="button" onClick={() => onPick(p.starter)} className={cn(choiceClass(false), "gap-2")}>
            {Icon && <Icon aria-hidden strokeWidth={1.75} className="size-4 text-teal-700" />}{p.label}
          </button>
        );
      })}
    </div>
  );
}

/** The real status of the crisis record, word for word: never "help is on the way" unless a clinician was alerted. */
function CrisisBanner({ note, compact }: { note: FamilyNote; compact?: boolean }) {
  const { t, lang } = useFamilyCopy();
  const autonomous = useAutonomousSpace();
  const c = note.crisis!;
  return (
    <div role="alert" className={cn("rounded-2xl border border-rose-100 bg-rose-50 p-3 text-sm text-rose-700", compact && "mt-3")}>
      <p className="font-medium">{c.careTeamAlerted ? t.journal.crisis[c.status] : autonomous ? t.autonomous.nobody : t.journal.crisisNoAlert}</p>
      {!c.careTeamAlerted && autonomous && <EmergencyNumbers language={lang} headingLevel={3} />}
      <p className="mt-1">{t.journal.emergency}</p>
      {note.support?.emergencyResources?.length ? <ul className="mt-1 list-disc ps-5">{note.support.emergencyResources.map((r) => <li key={r} dir="ltr">{r}</li>)}</ul> : null}
    </div>
  );
}

// ---------------------------------------------------------------- recent notes (beside the day's form)
export function RecentNotes({ childId, version }: { childId: string; version?: string | number }) {
  const { t, lang } = useFamilyCopy();
  const notes = useLoad(() => familyApi.notes(childId).then((r) => r.data.slice(0, 6)), [childId, version]);
  const time = (iso: string) => new Date(iso).toLocaleTimeString(lang === "ar" ? "ar" : "en", { hour: "2-digit", minute: "2-digit" });
  return (
    <Card>
      <CardTitle icon={BookOpen} title={t.care.recent} />
      {notes.error ? <LoadError error={notes.error} retry={notes.reload} />
        : !notes.data ? <div aria-hidden className={cn(skeletonClass, "h-40")} />
        : notes.data.length === 0 ? <Empty icon={BookOpen}>{t.journal.empty}</Empty>
        : (
          <ol className="space-y-5">
            {groupByDay(notes.data).map((group) => (
              <li key={group.day}>
                <p className="mb-2 text-xs font-semibold text-teal-700">{dayLabel(group.items[0].createdAt, lang)}</p>
                <ul className="divide-y divide-line/70">
                  {group.items.map((n) => (
                    <li key={n.id} className="py-3 first:pt-0">
                      <p className="text-xs tabular-nums text-ink-subtle">{time(n.createdAt)}</p>
                      <p className="mt-1 line-clamp-4 whitespace-pre-wrap break-words text-sm leading-relaxed text-ink" dir="auto">{n.reported.content}</p>
                      {n.analysisStatus === "PENDING" && <p className="mt-1.5 text-xs text-ink-muted">{t.journal.pending}</p>}
                      {!!n.aiReading?.themes.length && (
                        <ul aria-label={t.journal.themes} className="mt-2 flex flex-wrap gap-1.5">{n.aiReading.themes.map((theme) => <li key={theme}><Badge>{theme}</Badge></li>)}</ul>
                      )}
                      {n.crisis && <CrisisBanner note={n} compact />}
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
        )}
    </Card>
  );
}

// ---------------------------------------------------------------- history and progress (looking back)
export function ChildHistory({ childId }: { childId: string }) {
  const { t, lang } = useFamilyCopy();
  const history = useLoad(() => familyApi.checkins(childId).then((r) => r.data), [childId]);
  return (
    <Card>
      <CardTitle icon={History} title={t.care.history} />
      {history.error ? <LoadError error={history.error} retry={history.reload} />
        : !history.data ? <div aria-hidden className={cn(skeletonClass, "h-40")} />
        : <HistoryList parent={history.data.parent} child={history.data.child} lang={lang} />}
    </Card>
  );
}

function HistoryList({ parent, child, lang }: { parent: Observation[]; child: { date: string; mood: number; energy: number; focus: number | null; sleepHours: number }[] | null; lang: "en" | "ar" }) {
  const { t } = useFamilyCopy();
  const [page, setPage] = useState(0);
  const days = [...new Set([...parent.map((p) => p.date.slice(0, 10)), ...(child ?? []).map((c) => c.date.slice(0, 10))])].sort().reverse();
  if (!days.length) return <Empty icon={History}>{t.overview.none}</Empty>;
  const pages = Math.ceil(days.length / PAGE_DAYS);
  const at = Math.min(page, pages - 1);
  const shown = days.slice(at * PAGE_DAYS, (at + 1) * PAGE_DAYS);
  // Scale fields read "n/5" (LTR, so the fraction never flips); sleep stays a plain number.
  const value = (field: ObsField, v: number | null) => (v === null ? t.checkin.unknown : field === "sleepHours" ? String(v) : <span dir="ltr">{v}/5</span>);
  const line = (o: { mood: number | null; energy: number | null; focus: number | null; sleepHours: number | null }) => (
    <span className="tabular-nums">{t.checkin.fields.mood} {value("mood", o.mood)} · {t.checkin.fields.energy} {value("energy", o.energy)} · {t.checkin.fields.focus} {value("focus", o.focus)} · {t.checkin.fields.sleepHours} {value("sleepHours", o.sleepHours)}</span>
  );
  return (
    <>
    <ul className="space-y-2.5">
      {shown.map((d) => {
        const p = parent.find((o) => o.date.slice(0, 10) === d);
        const c = child?.find((o) => o.date.slice(0, 10) === d);
        return (
          <li key={d} className="fam-inset flex gap-3 p-3.5 text-sm">
            <Face level={(p ?? c)?.mood} className="mt-0.5 text-3xl" />
            <div className="min-w-0 space-y-1.5">
              <p className="font-medium text-ink">{new Date(`${d}T12:00:00`).toLocaleDateString(lang === "ar" ? "ar" : "en", { weekday: "long", day: "numeric", month: "short" })}</p>
              {p && <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-ink-soft"><Badge tone="teal">{t.checkin.yours}</Badge>{line(p)}</p>}
              {c && <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-ink-soft"><Badge tone="amber">{t.checkin.childOwn}</Badge>{line(c)}</p>}
            </div>
          </li>
        );
      })}
    </ul>
    {pages > 1 && (
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <SecondaryButton disabled={at === 0} onClick={() => setPage(at - 1)}><ChevronLeft aria-hidden className="rtl:-scale-x-100" />{t.care.newer}</SecondaryButton>
        <p role="status" className="text-sm tabular-nums text-ink-muted">{t.care.range(at * PAGE_DAYS + 1, at * PAGE_DAYS + shown.length, days.length)}</p>
        <SecondaryButton disabled={at === pages - 1} onClick={() => setPage(at + 1)}>{t.care.older}<ChevronRight aria-hidden className="rtl:-scale-x-100" /></SecondaryButton>
      </div>
    )}
    </>
  );
}

export function ChildProgress({ childId }: { childId: string }) {
  const { t } = useFamilyCopy();
  const report = useLoad(() => familyApi.report(childId).then((r) => r.data), [childId]);
  if (report.error) return <LoadError error={report.error} retry={report.reload} />;
  if (!report.data) return <div aria-hidden className={cn(skeletonClass, "h-56")} />;
  const { summary } = report.data;
  return (
    <Card className="print:border-0">
      <CardTitle icon={TrendingUp} title={t.progress.title} subtitle={<>{t.progress.lead} <span dir="ltr" className="tabular-nums">({report.data.from} → {report.data.to})</span></>} />
      {summary.daysObserved === 0 ? <Empty icon={TrendingUp}>{t.progress.noData}</Empty> : (
        <div className="space-y-5">
          <dl className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            <StatTile label={t.progress.days} value={summary.daysObserved} />
            {(["mood", "energy", "focus", "sleepHours"] as const).map((f) => (
              <StatTile key={f} label={t.checkin.fields[f]} value={summary.averages[f] ?? "—"} hint={`${t.progress.unknown}: ${summary.unknownAnswers[f] ?? 0}`} />
            ))}
          </dl>
          {summary.sleepRange && <p className="text-sm text-ink-soft">{t.progress.sleepRange}: <span dir="ltr" className="tabular-nums">{summary.sleepRange.min}–{summary.sleepRange.max} h</span></p>}
          {summary.difficulties.length > 0 && (
            <div>
              <h3 className="text-sm font-medium text-ink">{t.progress.difficulties}</h3>
              <ul className="mt-2 flex flex-wrap gap-2">{summary.difficulties.map((d) => <li key={d.label}><Badge>{t.difficulty[d.label] ?? d.label} · <span className="tabular-nums">{d.count}</span></Badge></li>)}</ul>
            </div>
          )}
        </div>
      )}
      <p className="mt-5 text-xs text-ink-muted">{report.data.disclaimer}</p>
    </Card>
  );
}
