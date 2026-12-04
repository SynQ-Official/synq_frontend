"use client";

import { useState } from "react";
import { familyApi, type OrientationIndication, type OrientationScore } from "@/lib/family/api";
import { orientationOffered, pickLocalized } from "@/lib/family/logic";
import { Card, CardTitle, choiceClass, Notice, PrimaryButton, useAutonomousSpace, useFamilyCopy, useLoad } from "./ui";
import { ClipboardList } from "lucide-react";

/**
 * The parent's own answers about the child. Shown only when the API says the feature is available (otherwise nothing is
 * rendered). The result is an indication to discuss with a professional, never a diagnosis.
 */
export function ChildOrientation({ childId }: { childId: string }) {
  const { t, lang } = useFamilyCopy();
  const autonomous = useAutonomousSpace();
  const view = useLoad(() => familyApi.orientation(childId).then((r) => r.data), [childId]);
  const [answers, setAnswers] = useState<Record<string, OrientationScore>>({});
  const [result, setResult] = useState<{ indication: OrientationIndication | null; refused: boolean } | null>(null);
  const [incomplete, setIncomplete] = useState(false);
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);

  if (!view.data || !orientationOffered(view.data)) return null;
  const questions = view.data.questions ?? [];
  const latest = result ? result.indication : view.data.latestIndication ?? null;
  // Only the server's own answer decides whether nobody was notified (a consented follower can exist).
  const refused = result?.refused === true;

  const submit = async () => {
    if (questions.some((q) => answers[q.id] === undefined)) return setIncomplete(true);
    setBusy(true);
    setIncomplete(false);
    setFailed(false);
    try {
      const { data, support } = await familyApi.answerOrientation(childId, questions.map((q) => ({ questionId: q.id, value: answers[q.id] })));
      setResult({ indication: data, refused: support?.clinicianNotified === false });
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card>
      <CardTitle icon={ClipboardList} title={t.orientation.title} subtitle={t.orientation.lead} />
      <div className="mt-5 space-y-5">
        {questions.map((q) => (
          <fieldset key={q.id} className="min-w-0 space-y-2.5">
            <legend className="text-sm font-medium text-ink">{pickLocalized(q.text, lang)}</legend>
            <div className="flex flex-wrap gap-2">
              {t.orientation.scale.map((label, value) => (
                <button key={label} type="button" aria-pressed={answers[q.id] === value} onClick={() => setAnswers((a) => ({ ...a, [q.id]: value as OrientationScore }))} className={choiceClass(answers[q.id] === value)}>{label}</button>
              ))}
            </div>
          </fieldset>
        ))}
        {questions.length > 0 && <PrimaryButton onClick={() => void submit()} disabled={busy}>{t.orientation.submit}</PrimaryButton>}
        {incomplete && <Notice kind="error">{t.orientation.incomplete}</Notice>}
        {failed && <Notice kind="error">{t.orientation.error}</Notice>}
        {refused && autonomous && <Notice kind="info">{t.autonomous.nobody}</Notice>}
        {latest && (
          <div className="fam-inset space-y-2 p-3">
            <p className="text-sm font-medium">{t.orientation.indication}</p>
            <p className="text-xs text-ink-muted">{t.orientation.last(new Date(latest.createdAt).toLocaleDateString(lang === "ar" ? "ar" : "en", { day: "numeric", month: "short", year: "numeric" }))}</p>
            {latest.signals.length > 0 ? (
              <ul className="list-disc space-y-1 ps-5 text-sm">{latest.signals.map((s) => <li key={s}>{autonomous && s === "SAFETY" ? t.autonomous.orientationSafety : t.orientation.signals[s]}</li>)}</ul>
            ) : (
              <p className="text-sm text-ink-muted">{t.orientation.none}</p>
            )}
          </div>
        )}
      </div>
    </Card>
  );
}
