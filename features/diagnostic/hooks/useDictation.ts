"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { LANGS, type Lang } from "@/lib/i18n/config";
import { getSpeechRecognition, releaseRecognizer, wireRecognizer, type Recognizer } from "@/lib/patient/dictation";
import { dictationConsented, grantDictationConsent, watchDictationConsent, withdrawDictationConsent } from "@/lib/patient/dictation-consent";

type DictationHandlers = { onText: (text: string) => void; onError: (kind: "unsupported" | "failed") => void };

/**
 * Dictation into the composer. Off until the patient consents (the same consent as the journal, checked on every
 * press). Words arrive through `onText`; the recognizer is released on unmount and when consent is withdrawn.
 */
export function useDictation(language: Lang, handlers: DictationHandlers) {
  const [dictating, setDictating] = useState(false);
  const [supported, setSupported] = useState(false);
  const [consented, setConsented] = useState(false);
  const [asking, setAsking] = useState(false);
  const recognizer = useRef<Recognizer | null>(null);
  const latest = useRef(handlers);
  useEffect(() => {
    latest.current = handlers;
  });

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSupported(getSpeechRecognition() !== null);
      setConsented(dictationConsented());
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const release = useCallback(() => {
    releaseRecognizer(recognizer.current);
    recognizer.current = null;
    setDictating(false);
  }, []);

  useEffect(() => release, [release]);
  useEffect(() => watchDictationConsent(() => {
    release();
    setConsented(dictationConsented());
  }), [release]);

  const stop = useCallback(() => {
    recognizer.current?.stop();
    setDictating(false);
  }, []);

  const start = useCallback(() => {
    const Recognition = getSpeechRecognition();
    if (!Recognition) return latest.current.onError("unsupported");
    releaseRecognizer(recognizer.current);
    try {
      const next = new Recognition();
      next.lang = LANGS.find((item) => item.code === language)?.bcp47 ?? "en-US";
      next.interimResults = true;
      next.maxAlternatives = 1;
      wireRecognizer(next, {
        isCurrent: () => recognizer.current === next,
        onText: (text) => latest.current.onText(text),
        onFailure: () => latest.current.onError("failed"),
        onEnd: () => {
          recognizer.current = null;
          setDictating(false);
        },
      });
      recognizer.current = next;
      next.start();
      setDictating(true);
    } catch {
      recognizer.current = null;
      latest.current.onError("failed");
    }
  }, [language]);

  const toggle = useCallback(() => {
    if (dictating) return stop();
    if (!dictationConsented()) {
      setConsented(false);
      return setAsking(true);
    }
    start();
  }, [dictating, start, stop]);

  const consent = {
    consented,
    asking,
    setAsking,
    confirm: () => {
      grantDictationConsent();
      setConsented(true);
      setAsking(false);
    },
    withdraw: () => {
      release();
      withdrawDictationConsent();
      setConsented(false);
    },
  };

  return { dictating, supported, toggle, stop, consent };
}
