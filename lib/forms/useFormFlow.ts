"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { validationMessage } from "@/lib/i18n/validation";
import { focusField } from "@/components/shared/FormFeedback";
import { failureFor, type FormFailure } from "./outcome";
import { useGuardedSubmit } from "./useGuardedSubmit";

/** A form field as the person sees it: its DOM id, its label (for the summary) and, if different, the API's name for it. */
export type FieldDef = { id: string; label: string; api?: string };

/**
 * One form's whole submit story, so every form behaves the same way:
 * - one request at a time (`saving`), the failure kept until the next attempt (`failure`);
 * - local checks (`reject`) and the API's `errors[]` land on the same per-field messages (`errors`), cleared as the field is edited;
 * - one refused field gets keyboard focus, two or more get the summary (`items`, see FormErrorSummary);
 * - the banner shows what the fields cannot say: nothing for a plain refusal that the fields explain, the failure otherwise.
 */
export function useFormFlow<F extends string>(fields: Record<F, FieldDef>) {
  const { siteLanguage } = useLanguage();
  const submit = useGuardedSubmit();
  const submitRun = submit.run;
  const [local, setLocal] = useState<Partial<Record<F, string>>>({});
  const [dismissed, setDismissed] = useState<Partial<Record<F, true>>>({});
  const [tick, setTick] = useState(0);
  const names = Object.keys(fields) as F[];

  const server = useMemo(() => {
    const out: Partial<Record<F, string>> = {};
    for (const name of names) {
      const def = fields[name];
      const error = failureFor(submit.failure, def.api ?? name);
      if (error) out[name] = validationMessage(error.code, siteLanguage);
    }
    return out;
    // `fields` is rebuilt every render; its content only changes with the language and the failure
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [submit.failure, siteLanguage]);

  const errors: Partial<Record<F, string>> = {};
  for (const name of names) {
    const message = local[name] ?? (dismissed[name] ? undefined : server[name]);
    if (message) errors[name] = message;
  }
  const items = names.filter((n) => errors[n]).map((n) => ({ id: fields[n].id, label: fields[n].label, message: errors[n] as string }));

  // One refused field: focus goes straight to it. Two or more: the summary takes focus and links to each.
  useEffect(() => {
    if (tick > 0 && items.length === 1) focusField(items[0].id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tick]);

  const reject = useCallback((next: Partial<Record<F, string>>): boolean => {
    const refused = Object.values(next).some(Boolean);
    setLocal(refused ? next : {});
    if (refused) setTick((n) => n + 1);
    return refused;
  }, []);

  const clear = useCallback((name: F) => {
    setLocal((l) => (l[name] ? { ...l, [name]: undefined } : l));
    setDismissed((d) => ({ ...d, [name]: true }));
  }, []);

  const run = useCallback(
    async <T,>(save: () => Promise<T>) => {
      setLocal({});
      setDismissed({});
      const result = await submitRun(save);
      if (!result.ok && result.failure?.fields.length) setTick((n) => n + 1);
      return result;
    },
    [submitRun],
  );

  const failure: FormFailure | null =
    submit.failure && !(submit.failure.kind === "rejected" && items.length > 0) ? submit.failure : null;

  return { run, saving: submit.saving, failure, items, attempt: tick, errors, reject, clear, invalid: (name: F) => Boolean(errors[name]),
    /** The attributes a control needs to say it is refused and where the reason is (spread onto the input). */
    props: (name: F) => ({
      id: fields[name].id,
      "aria-invalid": errors[name] ? (true as const) : undefined,
      "aria-describedby": errors[name] ? `${fields[name].id}-error` : undefined,
    }),
  };
}
