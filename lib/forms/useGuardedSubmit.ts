"use client";

import { useCallback, useRef, useState } from "react";
import { classifyFailure, createSubmitGate, type FormFailure } from "./outcome";

export type SubmitResult<T> = { ok: true; value: T } | { ok: false; failure: FormFailure | null };

/**
 * Runs a save once at a time and keeps what went wrong until the next attempt. `failure` is null while idle, while saving and
 * after a success; a second call during a request returns `{ ok: false, failure: null }` without sending anything.
 */
export function useGuardedSubmit() {
  const gate = useRef(createSubmitGate());
  const [saving, setSaving] = useState(false);
  const [failure, setFailure] = useState<FormFailure | null>(null);

  const run = useCallback(async <T,>(save: () => Promise<T>): Promise<SubmitResult<T>> => {
    if (!gate.current.enter()) return { ok: false, failure: null };
    setSaving(true);
    setFailure(null);
    try {
      return { ok: true, value: await save() };
    } catch (error) {
      const next = classifyFailure(error);
      setFailure(next);
      return { ok: false, failure: next };
    } finally {
      gate.current.leave();
      setSaving(false);
    }
  }, []);

  return { run, saving, failure, clearFailure: useCallback(() => setFailure(null), []) };
}
