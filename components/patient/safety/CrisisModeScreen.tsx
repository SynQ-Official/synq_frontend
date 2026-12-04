"use client";

import { useEffect, useRef, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { Pause, Phone, Play } from "lucide-react";
import { EmergencyNumbers } from "@/components/help/EmergencyNumbers";
import { ResourceRow } from "@/components/patient/ui/SupportCard";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/contexts/LanguageContext";
import { usePatientCopy } from "@/hooks/usePatientCopy";
import type { SafetyPlan } from "@/lib/api/patient-types";
import { fill } from "@/lib/i18n/patient";
import { soundSources } from "@/lib/patient/ambiences";
import { readCachedSafetyPlan } from "@/lib/patient/safety-plan";

/** Where the sound files live, as in the ambience player (hooks/patient/useAmbiencePlayer.ts). */
const MEDIA_BASE = process.env.NEXT_PUBLIC_MEDIA_URL || "/media";

type Audio = NonNullable<SafetyPlan["audio"]>;

/** The emergency sound: a play/pause button, never autoplay, nothing downloaded until the patient asks. */
function EmergencyAudio({ audio, label }: { audio: Audio; label: string }) {
  const copy = usePatientCopy().safety.audio;
  const element = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);

  // Playback stops when the screen closes (the element is removed with it, and paused here to be sure).
  useEffect(() => {
    const el = element.current;
    return () => el?.pause();
  }, []);

  function toggle() {
    const el = element.current;
    if (!el) return;
    if (!el.paused) return el.pause();
    // AbortError is a pause that interrupted the start, not a failure.
    el.play().catch((error: unknown) => { if ((error as { name?: string } | null)?.name !== "AbortError") setFailed(true); });
  }
  const fail = () => setFailed(true);

  const sources = soundSources(audio.url, MEDIA_BASE);
  return (
    <section aria-labelledby="crisis-audio-title" className="space-y-3">
      <h2 id="crisis-audio-title" className="text-lg font-semibold text-ink">{copy.title}</h2>
      <div className="flex flex-wrap items-center gap-3 rounded-xl bg-white/80 px-3.5 py-2.5">
        <span className="min-w-0 flex-1 text-[0.9375rem] leading-6 text-ink" dir="auto">{label}</span>
        <Button type="button" variant="outline" onClick={toggle} className="min-h-11 rounded-full">
          {playing ? <Pause aria-hidden /> : <Play aria-hidden />}
          {playing ? copy.pause : copy.play}
        </Button>
      </div>
      {failed && <p role="status" className="text-sm text-ink-muted">{copy.failed}</p>}
      <audio ref={element} preload="none" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onEnded={() => setPlaying(false)}>
        {sources.map((src, index) => (
          // The last source failing means no format plays: say so.
          <source key={src} src={src} type={index === 0 ? "audio/ogg; codecs=opus" : "audio/mp4"} onError={index === sources.length - 1 ? fail : undefined} />
        ))}
      </audio>
    </section>
  );
}

/**
 * Crisis Mode: one calm full-screen page. It makes no request: the emergency numbers come from config/emergency.ts, and
 * the trusted person, the clinician's instructions and the sound come from the cached safety plan. Only the explicit
 * close button closes it (Escape and outside clicks are ignored). Radix traps focus inside and gives it back on close.
 */
export function CrisisModeScreen({ resources, onClose, opener = null }: { resources: readonly string[]; onClose: () => void; opener?: HTMLElement | null }) {
  const copy = usePatientCopy();
  const { language, direction } = useLanguage();
  const support = copy.live.support;
  const [plan] = useState<SafetyPlan | null>(() => readCachedSafetyPlan());
  const contact = plan?.trustedContact ?? null;
  const audioLabel = plan?.audio ? (language === "ar" ? plan.audio.labelAr : plan.audio.labelEn) : "";

  return (
    <Dialog.Root open>
      <Dialog.Portal>
        {/* The overlay is a layer of its own: a modal beneath it keeps its scroll lock, and this screen still scrolls. */}
        <Dialog.Overlay className="fixed inset-0 z-[80] bg-canvas" />
        <Dialog.Content
          dir={direction}
          aria-describedby={undefined}
          // Only the close button leaves this screen.
          onEscapeKeyDown={(event) => event.preventDefault()}
          onInteractOutside={(event) => event.preventDefault()}
          // Focus goes back to whatever opened Crisis Mode, when it is still on the page.
          onCloseAutoFocus={(event) => { event.preventDefault(); if (opener?.isConnected) opener.focus(); }}
          className="fixed inset-0 z-[80] overflow-y-auto bg-canvas text-ink outline-none"
        >
          <div className="mx-auto w-full max-w-2xl space-y-8 px-4 pb-12 pt-6 sm:px-6">
            <div className="flex items-start justify-between gap-3">
              <Dialog.Title className="text-2xl font-semibold text-balance sm:text-[1.75rem]">{support.title}</Dialog.Title>
              <Button type="button" variant="outline" onClick={onClose} className="min-h-11 shrink-0 rounded-full">{copy.sos.close}</Button>
            </div>
            <p className="text-base leading-7 text-ink-soft">{resources.length > 0 ? support.body : support.bodyShort}</p>

            {resources.length > 0 && (
              <section aria-label={support.region}>
                <ul className="space-y-2">
                  {resources.map((resource) => <ResourceRow key={resource} resource={resource} labels={support} />)}
                </ul>
              </section>
            )}

            <EmergencyNumbers language={language} headingLevel={2} />

            {contact && (
              <section aria-labelledby="crisis-trusted-title" className="space-y-3">
                <h2 id="crisis-trusted-title" className="text-lg font-semibold text-ink">{copy.safety.trusted.title}</h2>
                <Button asChild className="h-auto min-h-14 w-full justify-start whitespace-normal rounded-2xl px-5 py-4 text-start text-base">
                  <a href={`tel:${contact.phone.replace(/[^\d+]/g, "")}`}>
                    <Phone aria-hidden className="shrink-0" />
                    <span className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-x-4 gap-y-1">
                      <span className="min-w-0 break-words">
                        <span className="block break-words">{fill(copy.safety.trusted.call, { name: contact.name })}</span>
                        {contact.relation && <span className="block break-words text-sm font-normal opacity-80">{contact.relation}</span>}
                      </span>
                      <bdi dir="ltr" className="shrink-0 tabular-nums">{contact.phone}</bdi>
                    </span>
                  </a>
                </Button>
              </section>
            )}

            <div className="space-y-3">
              {plan?.instructions ? (
                <>
                  <h2 className="text-lg font-semibold text-ink">{copy.safety.instructions}</h2>
                  <p className="whitespace-pre-line break-words text-base leading-7 text-ink-soft" dir="auto">{plan.instructions}</p>
                </>
              ) : (
                <p className="text-base leading-7 text-ink-soft">{copy.safety.grounding}</p>
              )}
            </div>

            {plan?.audio && <EmergencyAudio audio={plan.audio} label={audioLabel} />}

            <p className="text-sm leading-6 text-ink-muted">{copy.sos.warning}</p>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
