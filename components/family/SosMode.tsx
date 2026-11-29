"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { EmergencyNumbers } from "@/components/help/EmergencyNumbers";
import { familyApi, type ChildLink } from "@/lib/family/api";
import { breathPhase } from "@/lib/family/logic";
import { telHref } from "@/lib/patient/sos";
import { Notice, SecondaryButton, useFamilyCopy, useLoad } from "./FamilyShell";

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";
const subscribeMotion = (onChange: () => void) => {
  const query = window.matchMedia(REDUCED_MOTION);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
};
const readMotion = () => window.matchMedia(REDUCED_MOTION).matches;

/** Calm full-screen mode: breathing, the child's safety plan, and the emergency numbers (always shown). */
export function SosMode({ onClose }: { onClose: () => void }) {
  const { t, lang, dir } = useFamilyCopy();
  const dialog = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  const kids = useLoad(() => familyApi.children().then((r) => r.data.filter((c) => c.status === "ACTIVE")), []);

  useEffect(() => { onCloseRef.current = onClose; });
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    const body = document.body;
    const overflow = body.style.overflow;
    body.style.overflow = "hidden";
    // The dialog is portaled straight into <body>: everything else there (the app shell, portals) is made inert while open.
    const behind = Array.from(body.children).filter((el) => el !== dialog.current) as HTMLElement[];
    const saved = behind.map((el) => ({ el, inert: el.hasAttribute("inert"), hidden: el.getAttribute("aria-hidden") }));
    for (const el of behind) {
      el.setAttribute("inert", "");
      el.setAttribute("aria-hidden", "true");
    }
    dialog.current?.querySelector<HTMLButtonElement>("[data-sos-close]")?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onCloseRef.current(); };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      for (const { el, inert, hidden } of saved) {
        if (!inert) el.removeAttribute("inert");
        if (hidden === null) el.removeAttribute("aria-hidden"); else el.setAttribute("aria-hidden", hidden);
      }
      body.style.overflow = overflow;
      opener?.focus();
    };
  }, []);

  return createPortal(
    <div ref={dialog} role="dialog" aria-modal="true" aria-labelledby="sos-title" dir={dir} className="fixed inset-0 z-[80] overflow-y-auto bg-canvas text-ink">
      <div className="mx-auto w-full max-w-2xl space-y-8 px-4 pb-12 pt-6 sm:px-6">
        <div className="flex items-center justify-between gap-3">
          <h2 id="sos-title" className="text-title tracking-[-0.02em]">{t.sos.title}</h2>
          <SecondaryButton data-sos-close onClick={onClose}>{t.sos.close}</SecondaryButton>
        </div>
        <p className="max-w-xl text-sm leading-relaxed text-ink-muted">{t.sos.lead}</p>

        <Breathing />

        <section aria-labelledby="sos-plan" className="space-y-4">
          <h3 id="sos-plan" className="text-base">{t.sos.plan}</h3>
          {kids.error ? <Notice kind="info">{t.sos.planError}</Notice> : kids.loading ? <p className="text-sm text-ink-muted">{t.loading}</p> : (
            kids.data?.map((child) => <ChildPlan key={child.childId} child={child} />)
          )}
        </section>

        <section aria-labelledby="sos-numbers" className="space-y-3">
          <h3 id="sos-numbers" className="text-base">{t.sos.emergency}</h3>
          <p className="text-sm text-ink-muted">{t.sos.emergencyLead}</p>
          <EmergencyNumbers language={lang} headingLevel={3} />
        </section>
      </div>
    </div>,
    document.body,
  );
}

/** The 4-4-4 breathing circle. Under reduced motion it does not scale: only the label and countdown remain. */
function Breathing() {
  const { t } = useFamilyCopy();
  const reduced = useSyncExternalStore(subscribeMotion, readMotion, () => false);
  const [elapsed, setElapsed] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setElapsed((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, []);

  const { phase, remaining } = breathPhase(elapsed);
  const step = (4 - remaining + 1) / 4;
  const scale = phase === "inhale" ? 0.6 + 0.4 * step : phase === "hold" ? 1 : 1 - 0.4 * step;

  return (
    <div className="flex flex-col items-center gap-5 py-4">
      <div aria-hidden className="flex size-56 items-center justify-center sm:size-64">
        <div
          style={{ transform: reduced ? undefined : `scale(${scale})` }}
          className="size-full rounded-full bg-gradient-to-br from-teal-200 to-sage-200 shadow-brand ease-linear transition-transform duration-1000"
        />
      </div>
      <p className="text-xl">{t.sos[phase]}</p>
      <p className="text-3xl tabular-nums text-teal-800" dir="ltr">{remaining}</p>
    </div>
  );
}

/** One active child's plan: warning signs, agreed steps, contacts (tel links with visible numbers), and API resources. */
function ChildPlan({ child }: { child: ChildLink }) {
  const { t } = useFamilyCopy();
  const res = useLoad(() => familyApi.safetyPlan(child.childId), [child.childId]);
  const plan = res.data?.data ?? null;
  const resources = res.data?.emergencyResources ?? [];

  return (
    <div className="space-y-3 rounded-2xl border border-line bg-white p-4">
      <h4 className="text-sm" dir="auto">{child.firstName}</h4>
      {child.clinician && <p className="text-sm text-ink-soft">{t.sos.clinician(child.clinician.name)}</p>}
      {res.error ? <Notice kind="info">{t.sos.planError}</Notice> : res.loading ? <p className="text-sm text-ink-muted">{t.loading}</p> : !plan ? (
        <Notice kind="info">{t.sos.noPlan}</Notice>
      ) : (
        <>
          {plan.warningSigns.length > 0 && (
            <div>
              <h5 className="text-sm">{t.sos.warningSigns}</h5>
              <ul className="mt-1 list-disc space-y-1 ps-5 text-sm" dir="auto">{plan.warningSigns.map((s) => <li key={s}>{s}</li>)}</ul>
            </div>
          )}
          {plan.agreedActions.length > 0 && (
            <div>
              <h5 className="text-sm">{t.sos.agreed}{plan.reviewedWithProfessional && <span className="ms-2 text-xs text-teal-700">{t.sos.reviewed}</span>}</h5>
              <ol className="mt-1 list-decimal space-y-1 ps-5 text-sm" dir="auto">{plan.agreedActions.map((a) => <li key={a}>{a}</li>)}</ol>
            </div>
          )}
          {plan.contacts.length > 0 && (
            <div>
              <h5 className="text-sm">{t.sos.contacts}</h5>
              <ul className="mt-1 divide-y divide-line/70 text-sm">
                {plan.contacts.map((c) => {
                  const href = telHref(c.phone);
                  return (
                    <li key={`${c.name}${c.phone}`} className="flex flex-wrap items-center justify-between gap-2 py-2">
                      <span dir="auto">
                        {c.name}
                        <span className="text-xs text-ink-muted"> · {c.role === "professional" ? t.sos.professional : t.safety.role[c.role]}{c.relation ? ` · ${c.relation}` : ""}</span>
                      </span>
                      {href ? <a href={href} className="min-h-11 inline-flex items-center underline-offset-4 hover:underline"><bdi dir="ltr">{c.phone}</bdi></a> : <bdi dir="ltr">{c.phone}</bdi>}
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </>
      )}
      {resources.length > 0 && (
        <div>
          <h5 className="text-sm">{t.sos.resources}</h5>
          <ul className="mt-1 space-y-1 text-sm" dir="auto">
            {resources.map((line) => {
              const href = telHref(line);
              return <li key={line}>{href ? <a href={href} className="underline-offset-4 hover:underline">{line}</a> : line}</li>;
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
