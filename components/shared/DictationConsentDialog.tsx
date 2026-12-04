"use client";

import { useState } from "react";
import { PatientModal } from "@/components/patient/ui/PatientModal";
import { Button } from "@/components/ui/button";
import type { Lang } from "@/lib/i18n/config";
import { dictationCopy } from "@/lib/i18n/dictation";

/**
 * The one consent dialog for voice dictation (journal and Mira composer). The box starts unticked every time the
 * dialog opens; only a ticked box plus the confirm button turns dictation on.
 */
export function DictationConsentDialog({
  open,
  language,
  onOpenChange,
  onConfirm,
}: {
  open: boolean;
  language: Lang;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
}) {
  const copy = dictationCopy(language);
  const [agreed, setAgreed] = useState(false);

  function change(next: boolean) {
    if (!next) setAgreed(false);
    onOpenChange(next);
  }

  return (
    <PatientModal open={open} onOpenChange={change} title={copy.consentTitle} description={copy.consentBody} size="md">
      <div className="space-y-4">
        <label className="flex items-start gap-3 text-sm text-ink">
          <input type="checkbox" className="mt-1" checked={agreed} onChange={(event) => setAgreed(event.target.checked)} />
          <span>{copy.consentCheck}</span>
        </label>
        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={() => change(false)}>{copy.cancel}</Button>
          <Button
            type="button"
            disabled={!agreed}
            onClick={() => {
              setAgreed(false);
              onConfirm();
            }}
          >
            {copy.consentConfirm}
          </Button>
        </div>
      </div>
    </PatientModal>
  );
}
