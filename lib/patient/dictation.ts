"use client";

/** Browser voice typing (Web Speech API). Not everywhere: callers feature-detect with `getSpeechRecognition()`. */
export type RecognitionEvent = { resultIndex: number; results: ArrayLike<{ isFinal: boolean } & ArrayLike<{ transcript: string }>> };
export type Recognizer = {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: RecognitionEvent) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  /** Ends listening and lets the final sentences arrive (the Stop button). */
  stop: () => void;
  /** Ends listening at once and drops what is pending (withdraw, leaving the page). */
  abort: () => void;
};

type RecognizerConstructor = new () => Recognizer;

export function getSpeechRecognition(): RecognizerConstructor | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as Record<string, unknown>;
  return ((w.SpeechRecognition || w.webkitSpeechRecognition) as RecognizerConstructor | undefined) ?? null;
}

/** Text the patient already wrote, then the spoken words. Truncated to `maxLength`, like the textarea. */
export function appendDictation(current: string, transcript: string, maxLength: number): string {
  const spoken = transcript.trim();
  if (!spoken) return current;
  const joiner = current === "" || /\s$/.test(current) ? "" : " ";
  return `${current}${joiner}${spoken}`.slice(0, maxLength);
}

/** The final sentences of a recognition event. Interim text is not kept, so nothing is written twice. */
export function finalTranscript(event: RecognitionEvent): string {
  let text = "";
  for (let index = event.resultIndex; index < event.results.length; index++) {
    const result = event.results[index];
    if (result.isFinal) text += result[0]?.transcript ?? "";
  }
  return text;
}

/** Off-screen until the browser can do it; the consent gate comes before listening. */
export function dictationMode(supported: boolean, consented: boolean): "hidden" | "ask" | "on" {
  if (!supported) return "hidden";
  return consented ? "on" : "ask";
}

/** A refused microphone is calm news for the patient; our own stop is not an error at all. */
export function dictationFailure(error: string): "refused" | "failed" | null {
  if (error === "not-allowed" || error === "service-not-allowed") return "refused";
  if (error === "no-speech" || error === "aborted") return null;
  return "failed";
}

/** An entry can be saved with a few words, a tag, an emotion or a mood: text alone is not required. */
export function hasEntryContent(values: { content: string; moodScore: number | null; emotions: readonly string[]; tags?: readonly string[] }): boolean {
  return values.content.trim() !== "" || values.moodScore !== null || values.emotions.length > 0 || (values.tags?.length ?? 0) > 0;
}

/** Routes a recognizer's events to the screen. An instance that is no longer current is ignored entirely. */
export function wireRecognizer(
  rec: Recognizer,
  handlers: { isCurrent: () => boolean; onText: (text: string) => void; onFailure: (kind: "refused" | "failed") => void; onEnd: () => void },
) {
  rec.onresult = (event) => {
    if (!handlers.isCurrent()) return;
    const text = finalTranscript(event);
    if (text) handlers.onText(text);
  };
  rec.onerror = (event) => {
    if (!handlers.isCurrent()) return;
    const kind = dictationFailure(event.error);
    handlers.onEnd();
    if (kind) handlers.onFailure(kind);
  };
  rec.onend = () => {
    if (!handlers.isCurrent()) return;
    handlers.onEnd();
  };
}

/** Detaches every handler, then aborts: nothing can arrive after the patient withdrew or left. */
export function releaseRecognizer(rec: Recognizer | null) {
  if (!rec) return;
  rec.onresult = null;
  rec.onerror = null;
  rec.onend = null;
  rec.abort();
}
