"use client";

import { Fragment, useEffect, useRef, useState, type FormEvent } from "react";
import { Plus, Trash2 } from "lucide-react";
import { familyApi, type ParentDifficulty, type ParentNote, type UrgentSupport, type WellbeingDay } from "@/lib/family/api";
import { bandEmoji, cleanNote, dayLabel, groupByDay, isHttpsUrl, localDate, NOTE_MAX, pickLocalized, strainEmoji, strainKey, todayEntry } from "@/lib/family/logic";
import { WhySuggested } from "./WhySuggested";
import { PromptChips } from "./ChildRecords";
import { cn } from "@/lib/utils";
import { Card, inputClass, LoadError, Notice, PageHeading, PrimaryButton, useFamilyCopy, useLoad } from "./FamilyShell";

const DIFFICULTIES: ParentDifficulty[] = ["sleep", "time", "work", "isolation", "conflict", "worry", "health", "other"];
const SCALE = Array.from({ length: 11 }, (_, n) => n);
const PROMPT_ICONS = ["🌿", "🔋", "🤲"];
type Support = Awaited<ReturnType<typeof familyApi.support>>;
type Loaded<T> = { data?: T; error?: unknown; loading: boolean; reload: () => void };

const chip = (on: boolean) => cn("min-h-11 rounded-full px-3.5 text-sm ring-1 transition", on ? "bg-teal-700 text-white ring-teal-700" : "bg-white text-ink-soft ring-line hover:ring-teal-200");

/** The parent's own space, outside any child: today's check-in, the support read from it, and a private journal. */
export function ParentSelf() {
  const { t } = useFamilyCopy();
  const week = useLoad(() => familyApi.wellbeing(7).then((r) => r.data), []);
  const support = useLoad(() => familyApi.support(), []);
  return (
    <div className="space-y-5 lg:space-y-6">
      <PageHeading title={t.me.title} lead={t.me.lead} />
      <div className="grid items-start gap-5 xl:grid-cols-2">
        {week.error ? <LoadError error={week.error} retry={week.reload} />
          : week.data === undefined ? <div className="lm-glass h-80 animate-pulse" aria-busy aria-label={t.loading} />
          : <CheckinForm today={todayEntry(week.data)} onSaved={support.reload} />}
        <SupportPanel state={support} />
      </div>
      <Journal onSaved={support.reload} />
    </div>
  );
}

/** Each answer starts unset and must be chosen: nothing is recorded that the parent did not pick. */
function CheckinForm({ today, onSaved }: { today: WellbeingDay | null; onSaved: () => void }) {
  const { t } = useFamilyCopy();
  const copy = t.me.checkin;
  const [fatigue, setFatigue] = useState<number | null>(today?.fatigue ?? null);
  const [stress, setStress] = useState<number | null>(today?.stress ?? null);
  const [load, setLoad] = useState<number | null>(today?.load ?? null);
  const [needsRest, setNeedsRest] = useState(today?.needsRest ?? false);
  const [difficulties, setDifficulties] = useState<ParentDifficulty[]>(today?.difficulties ?? []);
  const [note, setNote] = useState<{ tone: "ok" | "error"; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const toggle = (d: ParentDifficulty) => setDifficulties((list) => (list.includes(d) ? list.filter((x) => x !== d) : [...list, d]));

  const save = async (e: FormEvent) => {
    e.preventDefault();
    if (fatigue === null || stress === null || load === null) return;
    setBusy(true);
    setNote(null);
    try {
      await familyApi.saveWellbeing({ date: localDate(), fatigue, stress, load, needsRest, difficulties });
      setNote({ tone: "ok", text: copy.saved });
      onSaved();
    } catch {
      setNote({ tone: "error", text: copy.error });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card>
      <form onSubmit={save} className="space-y-5">
        <div>
          <h2 className="text-lg ">{copy.title}</h2>
          <p className="mt-1 text-sm text-ink-muted">{copy.lead}</p>
        </div>
        <Scale label={copy.fatigue} value={fatigue} onChange={setFatigue} />
        <Scale label={copy.stress} value={stress} onChange={setStress} />
        <Scale label={copy.load} value={load} onChange={setLoad} />
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" className="size-5 accent-teal-700" checked={needsRest} onChange={(e) => setNeedsRest(e.target.checked)} />
          {copy.needsRest}
        </label>
        <fieldset className="space-y-2">
          <legend className="text-sm font-medium">{copy.difficulties}</legend>
          <div className="flex flex-wrap gap-2">
            {DIFFICULTIES.map((d) => (
              <button key={d} type="button" aria-pressed={difficulties.includes(d)} onClick={() => toggle(d)} className={chip(difficulties.includes(d))}>{t.me.difficulty[d]}</button>
            ))}
          </div>
        </fieldset>
        <div className="flex flex-wrap items-center gap-3">
          <PrimaryButton type="submit" disabled={busy || fatigue === null || stress === null || load === null}>{today ? copy.update : copy.save}</PrimaryButton>
          {note && <Notice kind={note.tone}>{note.text}</Notice>}
        </div>
      </form>
    </Card>
  );
}

function Scale({ label, value, onChange }: { label: string; value: number | null; onChange: (n: number) => void }) {
  const { t } = useFamilyCopy();
  const emoji = strainEmoji(value);
  return (
    <fieldset className="space-y-2">
      <legend className="flex w-full items-center justify-between gap-2 text-sm font-medium">
        <span>{label}</span>
        <span className="flex items-center gap-2">
          {emoji && <span aria-hidden className="text-2xl leading-none">{emoji}</span>}
          <span dir="ltr" className="tabular-nums text-ink-muted">{value ?? "–"} / 10</span>
        </span>
      </legend>
      <div className="flex gap-0.5 rounded-full bg-white p-1 ring-1 ring-line">
        {SCALE.map((n) => (
          <button key={n} type="button" aria-pressed={value === n} aria-label={`${label}: ${n}`} onClick={() => onChange(n)}
            className={cn("min-h-11 min-w-0 flex-1 rounded-full text-xs tabular-nums transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-500", value === n ? "bg-teal-700 text-white" : "text-ink-soft hover:bg-canvas")}>{n}</button>
        ))}
      </div>
      <div className="flex items-center justify-between gap-2 text-xs text-ink-muted">
        <span className="flex items-center gap-1.5"><span aria-hidden className="text-base">😌</span>{t.me.checkin.low}</span>
        <span className="flex items-center gap-1.5">{t.me.checkin.high}<span aria-hidden className="text-base">😫</span></span>
      </div>
    </fieldset>
  );
}

/** A neutral read of the check-ins: never a diagnosis. With no reading it says "not enough", it never shows "all good". */
function SupportPanel({ state }: { state: Loaded<Support> }) {
  const { t, lang } = useFamilyCopy();
  const copy = t.me.support;
  if (state.error) return <LoadError error={state.error} retry={state.reload} />;
  if (!state.data) return <div className="lm-glass h-80 animate-pulse" aria-busy aria-label={t.loading} />;
  const { data: { strain, items }, meta } = state.data;
  const key = strainKey(strain?.band);
  const actions = items.filter((i) => i.kind === "action");
  const videos = items.filter((i) => i.kind === "video" && isHttpsUrl(i.url));

  return (
    <Card>
      <h2 className="text-lg ">{copy.title}</h2>
      <div className="mt-3 space-y-5">
          <div>
            <div className="flex items-center gap-3">
              <span aria-hidden className="inline-flex size-14 shrink-0 items-center justify-center rounded-2xl bg-canvas text-3xl">{bandEmoji(strain?.band)}</span>
              {key === "unknown" ? <p className="text-sm">{copy.notEnough}</p> : <p className="text-sm">{copy.bandLabel}: <span className="">{copy.band[key]}</span></p>}
            </div>
            <p className="mt-1 text-xs text-ink-muted">{copy.notDiagnosis}</p>
          </div>
          <section className="space-y-2">
            <h3 className="text-sm ">{copy.actions}</h3>
            {actions.length === 0 ? <p className="text-sm text-ink-muted">{items.length === 0 && meta.awaitingClinicalReview > 0 ? t.resources.reviewing : copy.empty}</p> : (
              <ul className="space-y-2">
                {actions.map((a) => (
                  <li key={a.id} className="rounded-xl bg-canvas p-3">
                    <p className="text-sm ">{pickLocalized(a.title, lang)}</p>
                    <p className="mt-0.5 text-sm text-ink-muted">{pickLocalized(a.summary, lang)}</p>
                    <WhySuggested reasons={a.reasons} />
                  </li>
                ))}
              </ul>
            )}
          </section>
          {videos.length > 0 && (
            <section className="space-y-2">
              <h3 className="text-sm ">{copy.videos}</h3>
              <ul className="space-y-2">
                {videos.map((v) => (
                  <li key={v.id} className="rounded-xl bg-canvas p-3">
                    <a href={v.url!} target="_blank" rel="noopener noreferrer" className="text-sm text-teal-800 underline-offset-4 hover:underline">
                      {pickLocalized(v.title, lang)} <span className="text-ink-muted">({copy.watchVideo})</span>
                    </a>
                    <p className="mt-0.5 text-sm text-ink-muted">{pickLocalized(v.summary, lang)}</p>
                    <WhySuggested reasons={v.reasons} />
                  </li>
                ))}
              </ul>
            </section>
          )}
      </div>
    </Card>
  );
}

/** Private: the note text goes to `writeSelfNote` and nowhere else. */
function Journal({ onSaved }: { onSaved: () => void }) {
  const { t, lang } = useFamilyCopy();
  const copy = t.me.journal;
  const notes = useLoad(() => familyApi.selfNotes().then((r) => r.data), []);
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [urgent, setUrgent] = useState<UrgentSupport | null>(null);
  const [busy, setBusy] = useState(false);
  const [removeFailed, setRemoveFailed] = useState(false);
  const fieldRef = useRef<HTMLTextAreaElement>(null);
  const addPrompt = (starter: string) => {
    setText((s) => (s.trim() ? `${s.trimEnd()}\n${starter}` : starter));
    fieldRef.current?.focus();
  };

  const add = async (e: FormEvent) => {
    e.preventDefault();
    const content = cleanNote(text);
    if (!content) return setError(text.trim() ? copy.tooLong : copy.empty);
    setBusy(true);
    setError("");
    try {
      const res = await familyApi.writeSelfNote(content);
      setText("");
      if (res.support?.level === "URGENT") setUrgent(res.support);
      // An unloaded or failed list is refetched whole; prepending to it would hide the rest of the journal.
      if (notes.data === undefined) notes.reload();
      else notes.setData([res.data, ...notes.data]);
      onSaved();
    } catch {
      setError(copy.error);
    } finally {
      setBusy(false);
    }
  };

  const remove = async (id: string) => {
    setRemoveFailed(false);
    try {
      await familyApi.removeSelfNote(id);
      notes.setData((notes.data ?? []).filter((n) => n.id !== id));
    } catch {
      setRemoveFailed(true);
    }
  };

  return (
    <Card>
      <div className="space-y-4">
        <div>
          <h2 className="text-lg ">{copy.title}</h2>
          <p className="mt-1 text-sm text-ink-muted">{copy.lead}</p>
        </div>
        {urgent && (
          <div role="alert" className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm">
            <p className="text-base text-rose-800 ">{copy.urgentTitle}</p>
            <p className="mt-1">{copy.urgentLead}</p>
            {urgent.emergencyResources.length > 0 && (
              <div className="mt-2">
                <p className="text-xs ">{copy.urgentList}</p>
                <ul className="mt-1 list-disc ps-5">{urgent.emergencyResources.map((r) => <li key={r}>{r}</li>)}</ul>
              </div>
            )}
          </div>
        )}
        <form onSubmit={add} className="space-y-3">
          <PromptChips prompts={copy.prompts} icons={PROMPT_ICONS} onPick={addPrompt} />
          <textarea ref={fieldRef} rows={3} maxLength={NOTE_MAX} aria-label={copy.placeholder} placeholder={copy.placeholder} className={inputClass} value={text} onChange={(e) => setText(e.target.value)} />
          <div className="flex flex-wrap items-center gap-3">
            <PrimaryButton type="submit" disabled={busy}><Plus className="size-4" aria-hidden />{copy.add}</PrimaryButton>
            {error && <Notice kind="error">{error}</Notice>}
            <p className="ms-auto text-xs tabular-nums text-ink-muted">{text.length} / {NOTE_MAX}</p>
          </div>
        </form>
        {notes.error ? <LoadError error={notes.error} retry={notes.reload} />
          : notes.data === undefined ? <p className="text-sm text-ink-muted">{t.loading}</p>
          : notes.data.length === 0 ? <p className="text-sm text-ink-muted">{copy.none}</p>
          : (
            <ol className="ms-3 border-s border-line">
              {groupByDay(notes.data).map((group) => (
                <Fragment key={group.day}>
                  <li className="ps-6 pt-2 text-sm font-medium">{dayLabel(group.items[0].createdAt, lang)}</li>
                  {group.items.map((n) => <NoteItem key={n.id} note={n} onRemove={() => void remove(n.id)} />)}
                </Fragment>
              ))}
            </ol>
          )}
        {removeFailed && <Notice kind="error">{copy.removeError}</Notice>}
      </div>
    </Card>
  );
}

function NoteItem({ note, onRemove }: { note: ParentNote; onRemove: () => void }) {
  const { t, lang } = useFamilyCopy();
  const copy = t.me.journal;
  const [confirming, setConfirming] = useState(false);
  const cancelRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (confirming) cancelRef.current?.focus();
  }, [confirming]);
  return (
    <li className="relative ps-6 pb-3">
      <span aria-hidden className="absolute start-0 top-4 size-3 -translate-x-1/2 rounded-full bg-teal-600 ring-4 ring-white rtl:translate-x-1/2" />
      <div className="rounded-2xl bg-white p-4 ring-1 ring-line">
      <div className="flex items-start justify-between gap-3">
        <p className="text-xs text-ink-muted">{new Date(note.createdAt).toLocaleTimeString(lang === "ar" ? "ar" : "en", { hour: "2-digit", minute: "2-digit" })}</p>
        {!confirming && (
          <button type="button" aria-label={copy.remove} onClick={() => setConfirming(true)} className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full text-rose-700 hover:bg-white">
            <Trash2 className="size-4" aria-hidden />
          </button>
        )}
      </div>
      {confirming && (
        <div role="group" aria-label={copy.removeConfirm} className="mt-2 flex flex-wrap items-center gap-2 text-sm">
          <p className="me-auto">{copy.removeConfirm}</p>
          <button type="button" onClick={onRemove} className="inline-flex min-h-11 items-center justify-center rounded-full bg-rose-700 px-4 text-white hover:bg-rose-800">{copy.removeYes}</button>
          <button ref={cancelRef} type="button" onClick={() => setConfirming(false)} className="inline-flex min-h-11 items-center justify-center rounded-full bg-white px-4 ring-1 ring-line hover:ring-teal-200">{copy.removeNo}</button>
        </div>
      )}
      <p className="mt-2 whitespace-pre-wrap break-words text-sm">{note.content}</p>
      <div className="mt-3 space-y-2 border-t border-line pt-3 text-xs text-ink-muted">
        {note.analysisStatus === "PENDING" && <p>{copy.pending}</p>}
        {note.analysisStatus === "FAILED" && <p>{copy.failed}</p>}
        {note.analysisStatus === "COMPLETED" && note.reading && (
          <>
            <p>{copy.reading}</p>
            {note.reading.emotions.length > 0 && (
              <div className="space-y-1.5">
                <p>{copy.emotions}</p>
                <ul className="flex flex-wrap gap-1.5">{note.reading.emotions.map((e) => <li key={e} className="rounded-full bg-canvas px-2.5 py-1 text-xs text-ink-soft">{e}</li>)}</ul>
              </div>
            )}
            {note.reading.sentiment && <p>{copy.tone}: {note.reading.sentiment}</p>}
          </>
        )}
      </div>
      </div>
    </li>
  );
}
