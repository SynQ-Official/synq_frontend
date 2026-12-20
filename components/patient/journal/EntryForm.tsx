"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { FieldError, FormFailureBanner } from "@/components/shared/FormFeedback";
import { createSubmitGate, failureFor, type FormFailure } from "@/lib/forms/outcome";
import { validationMessage } from "@/lib/i18n/validation";
import { AlertCircle, LockKeyhole, Save } from "lucide-react";
import { DictationControl } from "@/components/patient/journal/DictationControl";
import { MoodPicker } from "@/components/patient/ui/MoodPicker";
import { ScaleSlider } from "@/components/patient/ui/ScaleSlider";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { useLanguage } from "@/contexts/LanguageContext";
import { useConsents } from "@/hooks/patient/useCare";
import { usePatientCopy } from "@/hooks/usePatientCopy";
import { patientKey } from "@/lib/api/tokens";
import { fill } from "@/lib/i18n/patient";
import { appendDictation, hasEntryContent } from "@/lib/patient/dictation";
import { formatDay } from "@/lib/patient/format";
import { NEW_ENTRY_IS_PRIVATE, hasUnsharedClinician, resolvePrivacy, shareMode, switchDisabled } from "@/lib/patient/journal-privacy";
import { EMOTION_KEYS, moodFor, type EmotionKey } from "@/lib/patient/moods";
import { cn } from "@/lib/utils";
import { LogoSpinner } from "@/components/shared/LogoLoader";

export type EntryValues = {
  content: string;
  moodScore: number | null;
  goalScore: number | null;
  emotions: EmotionKey[];
  isPrivate: boolean;
};

export const EMPTY_ENTRY: EntryValues = { content: "", moodScore: null, goalScore: null, emotions: [], isPrivate: NEW_ENTRY_IS_PRIVATE };

const DRAFT_KEY = "synq_journal_draft";
const MAX_TEXT = 12000;

/**
 * A half-written entry survives a refresh in this tab (text only, sessionStorage: it is not kept after the tab closes).
 * It is stored under the signed-in patient's id and wiped on sign-out, so another patient on a shared device never sees it.
 */
export function loadDraft(): string {
  try {
    const key = patientKey(DRAFT_KEY);
    return key ? window.sessionStorage.getItem(key) ?? "" : "";
  } catch {
    return "";
  }
}
export function saveDraft(text: string) {
  try {
    const key = patientKey(DRAFT_KEY);
    if (!key) return;
    if (text) window.sessionStorage.setItem(key, text);
    else window.sessionStorage.removeItem(key);
  } catch {
    /* draft protection is best-effort */
  }
}

/**
 * The Smart Journal entry: mood, the emotions in the mix, the day in the patient's words and how
 * much of their intentions they achieved. Used to write and to edit. Nothing is required, but an
 * entry must hold something: text, a tag, an emotion or a mood. Ratings the patient skips stay unrecorded.
 * `variant="page"` is today's page: dated, on ruled paper, in the light of the chosen mood.
 * `insert` appends a prompt (from the companion column) to the text.
 */
export function EntryForm({
  initial = EMPTY_ENTRY,
  submitLabel,
  isSaving,
  failure,
  onSubmit,
  persistDraft = false,
  onCancel,
  variant = "plain",
  insert,
  isNew = false,
  tags = [],
}: {
  initial?: EntryValues;
  submitLabel: string;
  isSaving: boolean;
  /** The last save that failed, kept until the next attempt: its refused fields, or what it means (nothing saved / not confirmed). */
  failure?: FormFailure | null;
  onSubmit: (values: EntryValues) => void | Promise<void>;
  persistDraft?: boolean;
  onCancel?: () => void;
  variant?: "page" | "plain";
  insert?: { text: string; nonce: number };
  /** A new entry is kept private while sharing is not possible; an edit keeps the patient's choice (see resolvePrivacy). */
  isNew?: boolean;
  /** Tags the entry already carries (shown, not edited here). They count as content. */
  tags?: string[];
}) {
  const copy = usePatientCopy();
  const { language, siteLanguage } = useLanguage();
  const j = copy.journal;
  const page = variant === "page";
  const consents = useConsents().data;
  const mode = shareMode(consents);
  // Some active clinician is at NONE: a "full" line would promise a reader this clinician is not.
  const unshared = hasUnsharedClinician(consents);
  const [values, setValues] = useState<EntryValues>(initial);
  const [goalTouched, setGoalTouched] = useState(initial.goalScore !== null);
  const [attempted, setAttempted] = useState(false);
  const gate = useRef(createSubmitGate());
  // The API refused the text itself (too long, a character it cannot store): said under the text, not in a banner.
  const contentRefusal = failure?.kind === "rejected" ? failureFor(failure, "content") : undefined;
  useEffect(() => {
    if (contentRefusal) document.getElementById("journal-text")?.focus();
  }, [contentRefusal]);
  const canSave = hasEntryContent({ ...values, tags });
  const dictate = useCallback((text: string) => setValues((current) => ({ ...current, content: appendDictation(current.content, text, MAX_TEXT) })), []);

  useEffect(() => {
    if (!persistDraft) return;
    const draft = loadDraft();
    // Restore a saved draft once, on mount.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (draft) setValues((current) => (current.content ? current : { ...current, content: draft }));
  }, [persistDraft]);

  useEffect(() => {
    if (!persistDraft) return;
    const timer = window.setTimeout(() => saveDraft(values.content), 400);
    return () => window.clearTimeout(timer);
  }, [persistDraft, values.content]);

  useEffect(() => {
    if (!insert) return;
    // A prompt chosen beside the page lands at the end of the text, ready to answer.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setValues((current) => ({ ...current, content: current.content ? `${current.content.trimEnd()}

${insert.text} ` : `${insert.text} ` }));
    document.getElementById("journal-text")?.focus();
  }, [insert]);

  const update = (patch: Partial<EntryValues>) => setValues((current) => ({ ...current, ...patch }));
  const toggleEmotion = (emotion: EmotionKey) =>
    update({ emotions: values.emotions.includes(emotion) ? values.emotions.filter((item) => item !== emotion) : [...values.emotions, emotion].slice(0, 8) });

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setAttempted(true);
    if (!canSave) {
      // Nothing is sent: bring the patient back to the page they still need to write.
      document.getElementById("journal-text")?.focus();
      return;
    }
    const isPrivate = resolvePrivacy({ isNew, isPrivate: values.isPrivate, mode });
    // One save at a time: Enter held down or a second tap must not send the entry twice.
    if (!gate.current.enter()) return;
    try {
      await onSubmit({ ...values, isPrivate, content: values.content.trim(), goalScore: goalTouched ? values.goalScore ?? 5 : null });
    } finally {
      gate.current.leave();
    }
  }

  const form = (
    <form onSubmit={submit} className="space-y-7" noValidate>
      {page && (
        <header className="flex flex-wrap items-end justify-between gap-3 border-b border-white/70 pb-5">
          <p className="text-sm font-medium text-ink-muted">{formatDay(new Date(), language, { weekday: "long", month: "long", day: "numeric" })}</p>
          {values.isPrivate && <span className="chip"><LockKeyhole className="size-3" aria-hidden />{copy.common.private}</span>}
        </header>
      )}
      <fieldset>
        <legend className="text-base  text-ink">{page ? j.page.feel : j.mood.title}</legend>
        <p className="mb-3 mt-0.5 text-sm text-muted-foreground">{j.mood.hint}</p>
        <MoodPicker value={values.moodScore} onChange={(score) => update({ moodScore: score })} labels={j.mood.labels} ariaLabel={j.mood.title} />
      </fieldset>

      <fieldset>
        <legend className="text-base  text-ink">{j.emotions.title}</legend>
        <p className="mb-3 mt-0.5 text-sm text-muted-foreground">{j.emotions.hint}</p>
        <div className="flex flex-wrap gap-2">
          {EMOTION_KEYS.map((emotion) => {
            const active = values.emotions.includes(emotion);
            return (
              <button
                key={emotion}
                type="button"
                aria-pressed={active}
                onClick={() => toggleEmotion(emotion)}
                className={cn(
                  "rounded-full border px-3.5 py-2 text-sm font-medium transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-500",
                  active ? "border-transparent bg-ink text-white" : "border-line-strong bg-white/75 text-ink-soft hover:-translate-y-0.5 hover:bg-white",
                )}
              >
                {j.emotions[emotion]}
              </button>
            );
          })}
        </div>
      </fieldset>

      <div>
        {tags.length > 0 && <div className="mb-3 flex flex-wrap gap-1.5">{tags.map((tag) => <span key={tag} className="chip" dir="auto">{tag}</span>)}</div>}
        <label htmlFor="journal-text" className="text-base  text-ink">{page ? j.page.words : j.describe.title}</label>
        {page && <p className="mt-0.5 text-sm text-muted-foreground">{j.page.wordsHint}</p>}
        <div className="mb-3 mt-2 flex flex-wrap gap-2">
          {j.describe.prompts.map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => update({ content: values.content ? `${values.content.trimEnd()}\n\n${prompt} ` : `${prompt} ` })}
              className="rounded-full border border-teal-200 bg-teal-50/70 px-3 py-1.5 text-xs font-medium text-teal-800 hover:bg-teal-100"
            >
              {prompt}
            </button>
          ))}
        </div>
        <textarea
          id="journal-text"
          value={values.content}
          onChange={(event) => update({ content: event.target.value })}
          rows={page ? 9 : 7}
          maxLength={MAX_TEXT}
          dir="auto"
          placeholder={j.describe.placeholder}
          aria-invalid={(attempted && !canSave) || Boolean(contentRefusal)}
          aria-describedby={contentRefusal ? "journal-count journal-text-error" : "journal-count"}
          className={cn(
            page
              ? "lm-paper w-full resize-y text-base text-ink outline-none placeholder:text-muted-foreground"
              : "field-soft w-full resize-y px-4 py-3 text-[0.9375rem] leading-relaxed text-ink outline-none placeholder:text-muted-foreground",
            attempted && !canSave && "border-rose-700",
          )}
        />
        <FieldError id="journal-text" message={contentRefusal ? validationMessage(contentRefusal.code, siteLanguage) : undefined} />
        <div className="mt-1 flex items-center justify-between text-xs" id="journal-count">
          <span className="text-rose-700" role="alert">{attempted && !canSave ? j.needText : ""}</span>
          <span className="text-muted-foreground tabular-nums">{fill(j.describe.count, { n: values.content.length })}</span>
        </div>
        <DictationControl language={language} onText={dictate} paused={isSaving} full={values.content.length >= MAX_TEXT} />
      </div>

      <fieldset>
        <legend className="text-base  text-ink">{j.goals.title}</legend>
        <p className="mb-4 mt-0.5 text-sm text-muted-foreground">{j.goals.hint}</p>
        <ScaleSlider
          value={values.goalScore ?? 5}
          min={1}
          max={10}
          ariaLabel={j.goals.title}
          lowLabel={j.goals.low}
          highLabel={j.goals.high}
          format={(value) => (goalTouched ? fill(j.goals.value, { n: value }) : "—")}
          onChange={(value) => {
            setGoalTouched(true);
            update({ goalScore: value });
          }}
        />
      </fieldset>

      <div className="flex items-start justify-between gap-4 rounded-2xl border border-white/80 bg-white/65 p-4">
        <div className="flex min-w-0 items-start gap-3">
          <span className="stat-tile stat-tile-sage size-10 shrink-0"><LockKeyhole className="size-4" aria-hidden /></span>
          <div>
            <label htmlFor="journal-share" className="text-sm  text-ink">{j.share.title}</label>
            <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
              {{
                UNKNOWN: j.share.loading,
                NO_CLINICIAN: j.share.noClinician,
                NONE: j.share.off,
                FULL: unshared ? j.share.fullSome : j.share.full,
                FLAGGED_EXCERPTS: unshared ? j.share.excerptsSome : j.share.excerpts,
                MIXED: unshared ? j.share.mixedSome : j.share.mixed,
              }[mode]}
            </p>
            {values.isPrivate && (
              <>
                <p className="mt-2 text-xs leading-relaxed text-ink-soft">{j.share.privateNote}</p>
                <p className="mt-1 text-xs leading-relaxed text-ink-soft">{j.share.privateAlert}</p>
              </>
            )}
          </div>
        </div>
        <Switch id="journal-share" checked={!values.isPrivate} disabled={switchDisabled({ isPrivate: values.isPrivate, mode })} onCheckedChange={(checked) => update({ isPrivate: !checked })} />
      </div>

      {attempted && !canSave && (
        <p role="alert" className="flex items-start gap-2.5 rounded-xl border border-gold-100 bg-gold-50 px-4 py-3 text-sm font-medium text-gold-700">
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />{j.needText}
        </p>
      )}
      <FormFailureBanner failure={contentRefusal ? null : failure ?? null} hint={j.checkHistory} />

      <div className="flex flex-wrap justify-end gap-2">
        {onCancel && <Button type="button" variant="outline" onClick={onCancel}>{copy.common.cancel}</Button>}
        <Button type="submit" size="lg" disabled={isSaving}>
          {isSaving ? <LogoSpinner size={18} /> : <Save aria-hidden />}
          {isSaving ? j.saving : submitLabel}
        </Button>
      </div>
    </form>
  );

  if (!page) return form;
  const mood = moodFor(values.moodScore);
  return (
    <div data-mood={mood?.level ?? 3} className="lm-mood-stage p-5 sm:p-8">
      {form}
    </div>
  );
}
