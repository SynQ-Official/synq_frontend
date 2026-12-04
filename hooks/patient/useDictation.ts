"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { LANGS, type Lang } from "@/lib/i18n/config";
import { getSpeechRecognition, releaseRecognizer, wireRecognizer, type Recognizer } from "@/lib/patient/dictation";

/**
 * Listens while the patient is on the journal form. Final sentences go to `onText`. `stop` lets the last words land;
 * `release` drops the recognizer at once (withdraw, unmount). Consent is checked by the caller before `start`.
 */
export function useDictation(language: Lang, onText: (text: string) => void) {
  const [listening, setListening] = useState(false);
  const [failure, setFailure] = useState<"refused" | "failed" | null>(null);
  const recognizer = useRef<Recognizer | null>(null);
  const onTextRef = useRef(onText);

  useEffect(() => {
    onTextRef.current = onText;
  });

  const start = useCallback(() => {
    const Recognition = getSpeechRecognition();
    if (!Recognition) return setFailure("failed");
    releaseRecognizer(recognizer.current);
    const next = new Recognition();
    next.lang = LANGS.find((item) => item.code === language)?.bcp47 ?? "en-US";
    next.interimResults = false;
    next.maxAlternatives = 1;
    wireRecognizer(next, {
      isCurrent: () => recognizer.current === next,
      onText: (text) => onTextRef.current(text),
      onFailure: setFailure,
      onEnd: () => {
        recognizer.current = null;
        setListening(false);
      },
    });
    try {
      setFailure(null);
      recognizer.current = next;
      next.start();
      setListening(true);
    } catch {
      recognizer.current = null;
      setFailure("failed");
    }
  }, [language]);

  const stop = useCallback(() => {
    recognizer.current?.stop();
    setListening(false);
  }, []);

  const release = useCallback(() => {
    releaseRecognizer(recognizer.current);
    recognizer.current = null;
    setListening(false);
    setFailure(null);
  }, []);

  useEffect(() => release, [release]);

  return { listening, failure, start, stop, release };
}
