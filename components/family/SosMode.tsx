"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { EmergencyNumbers } from "@/components/help/EmergencyNumbers";
import { ApiError, resourcesOf } from "@/lib/api/errors";
import { familyApi, type SosKit } from "@/lib/family/api";
import { alertState, breathPhase, errorKind, localDate, pickLocalized } from "@/lib/family/logic";
import { cachedKits, flushSos, recordSosClose, recordSosOpen, refreshKits } from "@/lib/family/sos";
import { telHref } from "@/lib/patient/sos";
import { Notice, PrimaryButton, SecondaryButton, useFamilyCopy } from "./ui";

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";
const subscribeMotion = (onChange: () => void) => {
  const query = window.matchMedia(REDUCED_MOTION);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
};
const readMotion = () => window.matchMedia(REDUCED_MOTION).matches;

/**
 * Calm full-screen mode: breathing, the care path's script, the emergency numbers and the safety plan. It renders at once
 * from the cached copy; the network only refreshes it. The opening is recorded; the clinician is alerted only on demand.
 */
export function SosMode({ onClose, currentChildId, auto = false, noClinician = false }: { onClose: () => void; currentChildId?: string; auto?: boolean; /** A crisis answer said nobody was notified. */ noClinician?: boolean }) {
  const { t, lang, dir } = useFamilyCopy();
  const dialog = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  const [openedAt] = useState(() => new Date());
  const [kits, setKits] = useState<SosKit[]>(cachedKits);
  const [chosen, setChosen] = useState(currentChildId);
  const childId = chosen ?? (kits.length === 1 ? kits[0].childId : undefined);
  const kit = kits.find((k) => k.childId === childId);
  const recorded = useRef<string | null>(null);

  useEffect(() => { void refreshKits().then(setKits); }, []);
  // Recorded as soon as the child is known, with the time SOS was opened. The ref keeps it to one record.
  // `auto` (a crisis answer from a save) is not the parent opening SOS, so nothing is recorded for it.
  useEffect(() => {
    if (!childId || recorded.current || auto) return;
    recorded.current = recordSosOpen(childId, openedAt, localDate(openedAt));
  }, [childId, openedAt, auto]);

  // The event the alert needs. An auto-opened SOS has none until the parent presses the alert: it is recorded then, once.
  const ensureEvent = (): string => {
    if (!recorded.current) {
      recorded.current = recordSosOpen(childId as string, openedAt, localDate(openedAt));
    }
    return recorded.current;
  };

  const close = () => {
    if (recorded.current) recordSosClose(recorded.current);
    onClose();
  };
  useEffect(() => { onCloseRef.current = close; });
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
          <h2 id="sos-title" className="text-2xl font-semibold text-balance sm:text-[1.75rem]">{t.sos.title}</h2>
          <SecondaryButton data-sos-close onClick={close}>{t.sos.close}</SecondaryButton>
        </div>
        <p className="max-w-xl text-sm leading-relaxed text-ink-muted">{t.sos.lead}</p>

        <Breathing />

        {kits.length > 1 && !childId && (
          <fieldset className="space-y-2">
            <legend className="text-base font-semibold">{t.sos.choose}</legend>
            <div className="flex flex-wrap gap-2">{kits.map((k) => <SecondaryButton key={k.childId} type="button" onClick={() => setChosen(k.childId)}>{k.firstName}</SecondaryButton>)}</div>
          </fieldset>
        )}

        {kit && kit.scripts.length > 0 && (
          <section aria-labelledby="sos-script" className="space-y-3">
            <h3 id="sos-script" className="text-base font-semibold">{t.sos.script}</h3>
            {kit.scripts.map((s) => (
              <div key={s.id} className="rounded-[var(--radius-card)] border border-line bg-white p-4">
                <h4 className="text-sm font-semibold" dir="auto">{pickLocalized(s.title, lang)}</h4>
                <p className="mt-2 whitespace-pre-line text-base leading-relaxed" dir="auto">{pickLocalized(s.summary, lang)}</p>
              </div>
            ))}
          </section>
        )}

        <section aria-labelledby="sos-numbers" className="space-y-3">
          <h3 id="sos-numbers" className="text-base font-semibold">{t.sos.emergency}</h3>
          <p className="text-sm text-ink-muted">{t.sos.emergencyLead}</p>
          {kit?.emergencyNumber && <PrimaryButtonLink phone={kit.emergencyNumber} label={t.sos.familyNumber} />}
          <EmergencyNumbers language={lang} headingLevel={3} />
        </section>

        {childId && alertState(kit, noClinician) === "alert" && <AlertClinician childId={childId} ensureEvent={ensureEvent} />}
        {alertState(kit, noClinician) === "refused" && <Notice kind="info">{t.sos.noClinician}</Notice>}
        {childId && alertState(kit, noClinician) === "unavailable" && <Notice kind="info">{t.sos.alertUnavailable}</Notice>}

        <section aria-labelledby="sos-plan" className="space-y-4">
          <h3 id="sos-plan" className="text-base font-semibold">{t.sos.plan}</h3>
          {kits.length === 0 ? <Notice kind="info">{t.sos.planError}</Notice>
            : kits.filter((k) => !childId || k.childId === childId).map((k) => <ChildPlan key={k.childId} kit={k} />)}
        </section>
      </div>
    </div>,
    document.body,
  );
}

function PrimaryButtonLink({ phone, label }: { phone: string; label: string }) {
  const href = telHref(phone);
  const text = <>{label}: <bdi dir="ltr">{phone}</bdi></>;
  return href
    ? <a href={href} className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-rose-700 px-5 text-sm font-semibold text-white hover:bg-rose-800">{text}</a>
    : <p className="text-sm">{text}</p>;
}

/** The explicit alert. Never queued for later: the parent is told at once whether it left and whether someone got it. */
function AlertClinician({ childId, ensureEvent }: { childId: string; ensureEvent: () => string }) {
  const { t } = useFamilyCopy();
  const [state, setState] = useState<"idle" | "alerting" | "alerted" | "notDelivered" | "offline" | "noClinician">("idle");
  const [resources, setResources] = useState<string[]>([]);
  const noticeRef = useRef<HTMLDivElement>(null);
  // After the refusal, focus moves to its notice so a screen reader announces the no-clinician state at once.
  useEffect(() => { if (state === "noClinician") noticeRef.current?.focus(); }, [state]);
  const send = async () => {
    setState("alerting");
    try {
      const eventId = ensureEvent();
      await flushSos();
      const { data } = await familyApi.sosAlert(childId, eventId);
      setState(data.careTeamAlerted && data.delivery !== "ALERT_UNROUTED" ? "alerted" : "notDelivered");
    } catch (error) {
      // No clinician follows the child: the crisis is recorded, nobody is alerted, and the emergency resources are shown.
      if (errorKind(error) === "no-clinician") {
        setResources(resourcesOf((error as ApiError).payload));
        setState("noClinician");
      } else {
        setState("offline");
      }
    }
  };
  return (
    <section className="space-y-2">
      {state !== "noClinician" && <PrimaryButton type="button" onClick={() => void send()} disabled={state === "alerting" || state === "alerted"}>{state === "alerting" ? t.sos.alerting : t.sos.alert}</PrimaryButton>}
      {state !== "noClinician" && <p className="text-sm text-ink-muted">{t.sos.alertHint}</p>}
      {state === "alerted" && <Notice kind="ok">{t.sos.alerted}</Notice>}
      {(state === "notDelivered" || state === "offline") && <Notice kind="error">{t.sos[state]}</Notice>}
      {state === "noClinician" && <div ref={noticeRef} tabIndex={-1} className="outline-none"><Notice kind="info">{t.sos.noClinician}</Notice></div>}
      {state === "noClinician" && resources.length > 0 && <ul className="space-y-1 text-sm" dir="auto">{resources.map((line) => { const href = telHref(line); return <li key={line}>{href ? <a href={href} className="underline-offset-4 hover:underline">{line}</a> : line}</li>; })}</ul>}
    </section>
  );
}

/** The 4-4-4 breathing circle. Under reduced motion it does not scale: only the label and countdown remain. */
export function Breathing() {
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
          className="size-full rounded-full border-8 border-teal-200 bg-teal-100 ease-linear transition-transform duration-1000"
        />
      </div>
      <p className="text-xl">{t.sos[phase]}</p>
      <p className="text-3xl tabular-nums text-teal-800" dir="ltr">{remaining}</p>
    </div>
  );
}

/** One child's cached plan: warning signs, agreed steps, contacts (tel links with visible numbers), and API resources. */
function ChildPlan({ kit }: { kit: SosKit }) {
  const { t } = useFamilyCopy();
  const { plan, emergencyResources: resources } = kit;

  return (
    <div className="space-y-3 rounded-[var(--radius-card)] border border-line bg-white p-5">
      <h4 className="text-sm font-semibold" dir="auto">{kit.firstName}</h4>
      {!plan ? (
        <Notice kind="info">{t.sos.noPlan}</Notice>
      ) : (
        <>
          {plan.warningSigns.length > 0 && (
            <div>
              <h5 className="text-sm font-semibold">{t.sos.warningSigns}</h5>
              <ul className="mt-1 list-disc space-y-1 ps-5 text-sm" dir="auto">{plan.warningSigns.map((s) => <li key={s}>{s}</li>)}</ul>
            </div>
          )}
          {plan.agreedActions.length > 0 && (
            <div>
              <h5 className="text-sm font-semibold">{t.sos.agreed}{plan.reviewedWithProfessional && <span className="ms-2 text-xs text-teal-700">{t.sos.reviewed}</span>}</h5>
              <ol className="mt-1 list-decimal space-y-1 ps-5 text-sm" dir="auto">{plan.agreedActions.map((a) => <li key={a}>{a}</li>)}</ol>
            </div>
          )}
          {plan.contacts.length > 0 && (
            <div>
              <h5 className="text-sm font-semibold">{t.sos.contacts}</h5>
              <ul className="mt-1 divide-y divide-line/70 text-sm">
                {plan.contacts.map((c) => {
                  const href = telHref(c.phone);
                  return (
                    <li key={`${c.name}${c.phone}`} className="flex flex-wrap items-center justify-between gap-2 py-2">
                      <span dir="auto">
                        {c.name}
                        <span className="text-xs text-ink-muted"> · {c.role === "professional" ? t.sos.professional : t.safety.role[c.role]}{c.relation ? ` · ${c.relation}` : ""}</span>
                      </span>
                      {href ? <a href={href} className="inline-flex min-h-11 items-center rounded-lg border border-line-strong bg-white px-3.5 text-sm font-medium hover:border-teal-300 hover:bg-teal-50"><bdi dir="ltr">{c.phone}</bdi></a> : <bdi dir="ltr">{c.phone}</bdi>}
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
          <h5 className="text-sm font-semibold">{kit.autonomous ? t.autonomous.resources : t.sos.resources}</h5>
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
