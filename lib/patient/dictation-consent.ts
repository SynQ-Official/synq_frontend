import { sessionKey } from "@/lib/api/tokens";

/**
 * The patient's own choice to let the browser's speech service hear them. Off unless granted; stored per patient
 * on this device (purged on sign-out, see PATIENT_DATA_PREFIXES). SynQ itself keeps no audio.
 * Shared by the journal and the Mira composer.
 */
const CONSENT_KEY = "synq_dictation_consent";

function storage(): Storage | null {
  try {
    return typeof window === "undefined" ? null : window.localStorage;
  } catch {
    return null;
  }
}

export function dictationConsented(): boolean {
  const key = sessionKey(CONSENT_KEY);
  return Boolean(key && storage()?.getItem(key) === "1");
}

export function grantDictationConsent() {
  const key = sessionKey(CONSENT_KEY);
  if (key) storage()?.setItem(key, "1");
}

export function withdrawDictationConsent() {
  const key = sessionKey(CONSENT_KEY);
  if (key) storage()?.removeItem(key);
}

/** Calls `onChange` when the choice changes in another tab. Returns the function that stops watching. */
export function watchDictationConsent(onChange: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const listener = (event: StorageEvent) => {
    const key = sessionKey(CONSENT_KEY);
    if (key && event.key === key) onChange();
  };
  window.addEventListener("storage", listener);
  return () => window.removeEventListener("storage", listener);
}
