"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { Mic, MicOff } from "lucide-react";
import { DictationConsentDialog } from "@/components/shared/DictationConsentDialog";
import { Button } from "@/components/ui/button";
import { useDictation } from "@/hooks/patient/useDictation";
import type { Lang } from "@/lib/i18n/config";
import { dictationCopy } from "@/lib/i18n/dictation";
import { dictationConsented, grantDictationConsent, watchDictationConsent, withdrawDictationConsent } from "@/lib/patient/dictation-consent";
import { dictationMode, getSpeechRecognition } from "@/lib/patient/dictation";

const noSubscribe = () => () => {};

/**
 * Voice dictation for the journal text. Hidden where the browser cannot do it. Off until the patient consents
 * (checked again on every press, and when the choice changes in another tab). Dictated words are appended to the
 * draft. `paused` (saving) and `full` (text at its limit) stop listening.
 */
export function DictationControl({ language, onText, paused, full }: { language: Lang; onText: (text: string) => void; paused: boolean; full: boolean }) {
  const copy = dictationCopy(language);
  const supported = useSyncExternalStore(noSubscribe, () => getSpeechRecognition() !== null, () => false);
  const [consented, setConsented] = useState(false);
  const [asking, setAsking] = useState(false);
  const { listening, failure, start, stop, release } = useDictation(language, onText);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setConsented(dictationConsented());
  }, []);

  useEffect(() => watchDictationConsent(() => {
    release();
    setConsented(dictationConsented());
  }), [release]);

  useEffect(() => {
    if (paused || full) stop();
  }, [paused, full, stop]);

  const mode = dictationMode(supported, consented);
  if (mode === "hidden") return null;

  function press() {
    if (listening) return stop();
    if (!dictationConsented()) {
      setConsented(false);
      return setAsking(true);
    }
    start();
  }

  function withdraw() {
    release();
    withdrawDictationConsent();
    setConsented(false);
  }

  function confirm() {
    grantDictationConsent();
    setConsented(true);
    setAsking(false);
  }

  const note = listening ? copy.listening : full ? copy.full : paused ? copy.paused : "";

  return (
    <div className="mt-3 flex flex-wrap items-center gap-2">
      <Button type="button" size="sm" variant={listening ? "default" : "outline"} disabled={paused || full} onClick={press}>
        {listening ? <MicOff aria-hidden /> : <Mic aria-hidden />}
        {listening ? copy.stop : copy.start}
      </Button>
      {consented && (
        <button type="button" onClick={withdraw} className="text-xs font-medium text-muted-foreground underline underline-offset-2 hover:text-ink">{copy.withdraw}</button>
      )}
      <span aria-live="polite" className="text-xs text-teal-800">{note}</span>
      <span role="status" className="text-xs text-ink-soft">{failure ? (failure === "refused" ? copy.refused : copy.failed) : ""}</span>
      <DictationConsentDialog open={asking} language={language} onOpenChange={setAsking} onConfirm={confirm} />
    </div>
  );
}
