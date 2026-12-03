"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { EmergencyNumbers } from "@/components/help/EmergencyNumbers";
import { ResourceRow } from "@/components/patient/ui/SupportCard";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/contexts/LanguageContext";
import { usePatientCopy } from "@/hooks/usePatientCopy";

/**
 * Crisis Mode: one calm full-screen page with the resources the answer carried and every emergency line from
 * config/emergency.ts (the numbers never depend on the answer). It makes no request. Radix traps focus inside, closes on
 * Escape, and gives focus back on close; the close button is explicit and comes first.
 */
export function CrisisModeScreen({ resources, onClose, opener = null }: { resources: readonly string[]; onClose: () => void; opener?: HTMLElement | null }) {
  const copy = usePatientCopy();
  const { language, direction } = useLanguage();
  const support = copy.live.support;

  return (
    <Dialog.Root open onOpenChange={(open) => { if (!open) onClose(); }}>
      <Dialog.Portal>
        {/* The overlay is a layer of its own: a modal beneath it keeps its scroll lock, and this screen still scrolls. */}
        <Dialog.Overlay className="fixed inset-0 z-[80] bg-canvas" />
        <Dialog.Content
          dir={direction}
          aria-describedby={undefined}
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
            <p className="text-sm leading-6 text-ink-muted">{copy.sos.warning}</p>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
