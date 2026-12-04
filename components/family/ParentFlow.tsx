"use client";

import { useState } from "react";
import { HeartPulse, Headphones, Moon } from "lucide-react";
import { LocaleLink as Link } from "@/components/shared/LocaleLink";
import { ApiError } from "@/lib/api/errors";
import { useBrownNoise } from "@/hooks/family/useBrownNoise";
import { familyApi, type MedicationAnswer } from "@/lib/family/api";
import { localDate } from "@/lib/family/logic";
import { cn } from "@/lib/utils";
import { Card, CardTitle, choiceClass, LoadError, PrimaryButton, SecondaryButton, skeletonClass, useFamilyCopy, useLoad } from "./ui";
import { Breathing } from "./SosMode";

export const MEDICATIONS: MedicationAnswer[] = ["AS_PLANNED", "PARTLY", "MISSED", "REFUSED", "NOT_APPLICABLE"];
const MEDIA_URL = process.env.NEXT_PUBLIC_MEDIA_URL?.replace(/\/$/, "");
const NUDGE_KEY = "synq.family.fatigue.dismissed";

/** One question with fixed choices. `undefined` = not answered yet; `null` = "I don't know". `grid` lays a 0-5 scale out evenly. */
export function Question<T extends string | number>({ legend, options, value, onChange, grid = false }: { legend: string; options: { value: T; label: string }[]; value: T | null | undefined; onChange: (v: T | null) => void; grid?: boolean }) {
  const { t } = useFamilyCopy();
  return (
    <fieldset className="min-w-0 space-y-2.5">
      <legend className="text-sm font-medium text-ink">{legend}</legend>
      <div className={grid ? "grid grid-cols-6 gap-1.5" : "flex flex-wrap gap-2"}>
        {options.map((o) => <button key={o.value} type="button" aria-pressed={value === o.value} onClick={() => onChange(o.value)} className={cn(choiceClass(value === o.value), grid && "min-w-0 px-0 tabular-nums")}>{o.label}</button>)}
      </div>
      <button type="button" aria-pressed={value === null} onClick={() => onChange(null)} className={choiceClass(value === null)}>{t.checkin.unknown}</button>
    </fieldset>
  );
}

export const scale = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => ({ value: from + i, label: String(from + i) }));

/** One evening action from today's answers (a server rule; a suggestion only). Silent when there is nothing to say. */
export function TonightCard({ childId, version }: { childId: string; version?: string }) {
  const { t } = useFamilyCopy();
  const recs = useLoad(() => familyApi.recommendations(childId), [childId, version]);
  const tonight = recs.data?.data.tonight;
  if (!tonight) return null;
  const copy = t.tonight[tonight.code];
  return (
    <Card tone="calm">
      <p className="flex items-center gap-2 text-sm font-medium text-teal-700"><Moon aria-hidden className="size-4" />{t.tonight.title}</p>
      <p className="mt-3 text-lg leading-snug text-ink">{copy.title}</p>
      <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">{copy.body}</p>
      <p className="mt-3 text-xs text-ink-muted">{t.suggest.notice}</p>
    </Card>
  );
}

/** The care path's sounds as the server allows them. Without a media server, ADHD falls back to on-device brown noise. */
export function SmartAudio({ childId, allowNoise }: { childId: string; allowNoise: boolean }) {
  const { t, lang } = useFamilyCopy();
  const sounds = useLoad(() => familyApi.ambiences(childId).then((r) => r.data), [childId]);
  // The API refuses sounds for some children (a neutral 403): shown as unavailable, never as a load error.
  if (sounds.error instanceof ApiError && sounds.error.code === "SOUNDS_UNAVAILABLE") {
    return <Card><CardTitle icon={Headphones} title={t.audio.title} /><p className="text-sm text-ink-muted">{t.audio.unavailable}</p></Card>;
  }
  if (sounds.error) return <LoadError error={sounds.error} retry={sounds.reload} />;
  if (!sounds.data) return <div aria-hidden className={cn(skeletonClass, "h-32")} />;
  const playable = MEDIA_URL ? sounds.data : [];
  return (
    <Card>
      <CardTitle icon={Headphones} title={t.audio.title} />
      <div className="divide-y divide-line/70">
        {playable.map((s) => (
          <div key={s.id} className="flex flex-col gap-2 py-3 first:pt-0 sm:flex-row sm:items-center sm:justify-between">
            <span className="text-sm font-medium">{s.label[lang]}</span>
            <audio className="w-full sm:w-80" controls loop preload="none" aria-label={s.label[lang]} onPlay={(e) => document.querySelectorAll("audio").forEach((a) => { if (a !== e.currentTarget) a.pause(); })}>
              <source src={`${MEDIA_URL}/${s.url}.opus`} type='audio/ogg; codecs="opus"' />
              <source src={`${MEDIA_URL}/${s.url}.m4a`} type="audio/mp4" />
            </audio>
          </div>
        ))}
      </div>
      {playable.length === 0 && (allowNoise ? <DeviceNoise /> : <p className="text-sm text-ink-muted">{t.audio.none}</p>)}
    </Card>
  );
}

function DeviceNoise() {
  const { t } = useFamilyCopy();
  const { supported, playing, toggle } = useBrownNoise();
  if (!supported) return <p className="text-sm text-ink-muted">{t.audio.none}</p>;
  return <SecondaryButton aria-pressed={playing} onClick={toggle}>{playing ? t.sound.pause : t.sound.play}</SecondaryButton>;
}

/** A gentle break when the parent's own load reads heavy (the band the server already computes). Dismissed for the day. */
export function FatigueNudge() {
  const { t } = useFamilyCopy();
  const support = useLoad(() => familyApi.support().then((r) => r.data), []);
  const [dismissed, setDismissed] = useState(() => {
    try { return window.localStorage.getItem(NUDGE_KEY) === localDate(); } catch { return false; }
  });
  const [breathing, setBreathing] = useState(false);
  const band = support.data?.strain?.band;
  if (dismissed || (band !== "FATIGUED" && band !== "EXHAUSTED")) return null;
  const dismiss = () => {
    try { window.localStorage.setItem(NUDGE_KEY, localDate()); } catch { /* shown again next time */ }
    setDismissed(true);
  };
  return (
    <Card tone="warn" className="space-y-3">
      <h2 className="flex items-center gap-2 text-base text-ink"><HeartPulse aria-hidden strokeWidth={1.75} className="size-5 text-gold-700" />{t.fatigue.title}</h2>
      <p className="text-sm leading-relaxed">{t.fatigue.body}</p>
      {breathing && <Breathing />}
      <div className="flex flex-wrap items-center gap-2">
        <PrimaryButton onClick={() => setBreathing((v) => !v)}>{breathing ? t.sos.close : t.fatigue.breathe}</PrimaryButton>
        <Link href="/family?view=me" className="inline-flex min-h-11 items-center px-2 text-sm font-medium text-teal-700 underline-offset-4 hover:underline">{t.fatigue.resources}</Link>
        <SecondaryButton onClick={dismiss}>{t.fatigue.later}</SecondaryButton>
      </div>
    </Card>
  );
}
