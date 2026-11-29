"use client";

import { useState } from "react";
import { Phone, Plus, Trash2 } from "lucide-react";
import { familyApi, type SafetyContact, type SafetyPlan, type SupportItem } from "@/lib/family/api";
import { errorKind, groupByProtocol, isHttpsUrl, pickLocalized } from "@/lib/family/logic";
import { Card, inputClass, LoadError, Notice, PrimaryButton, SecondaryButton, useFamilyCopy, useLoad } from "./FamilyShell";
import { WhySuggested } from "./WhySuggested";

type GuidanceItem = { id: string; topic: string; title: string; summary: string; points: string[] };
type RecsResponse = Awaited<ReturnType<typeof familyApi.recommendations>>;

// ---------------------------------------------------------------- suggestions for this child
/** Activities and resources suggested for this child; they change as observations are recorded. */
export function ChildSuggestions({ childId }: { childId: string }) {
  const { t, lang } = useFamilyCopy();
  const res = useLoad(() => familyApi.recommendations(childId), [childId]);
  if (res.error) return <LoadError error={res.error} retry={res.reload} />;
  if (!res.data) return <p className="text-sm text-ink-muted">{t.loading}</p>;
  const { data: { activities, resources }, meta } = res.data;
  const dir = lang === "ar" ? "rtl" : undefined;
  const empty = meta.awaitingClinicalReview > 0 ? t.resources.reviewing : t.method.none;
  const block = (title: string, items: SupportItem[]) => (
    <Card className="h-full">
      <h3 className="text-sm ">{title}</h3>
      {items.length === 0 ? <p className="mt-2 text-sm text-ink-muted">{empty}</p> : (
        <ul className="mt-3 space-y-3">
          {items.slice(0, 4).map((i) => (
            <li key={i.id} className="rounded-xl bg-canvas p-3">
              {isHttpsUrl(i.url) ? <a href={i.url} target="_blank" rel="noopener noreferrer" dir={dir} className="text-teal-800 underline-offset-4 hover:underline">{pickLocalized(i.title, lang)}</a> : <p dir={dir}>{pickLocalized(i.title, lang)}</p>}
              <p dir={dir} className="mt-1 text-sm">{pickLocalized(i.summary, lang)}</p>
              <WhySuggested reasons={i.reasons} />
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
  return <div className="grid gap-4 md:grid-cols-2">{block(t.method.activities, activities)}{block(t.method.resources, resources)}</div>;
}

// ---------------------------------------------------------------- resources (clinically approved, for the clinician's track)
export function ChildResources({ childId }: { childId: string }) {
  const { t, lang } = useFamilyCopy();
  const res = useLoad(() => familyApi.resources(childId), [childId]);
  if (res.error) return <LoadError error={res.error} retry={res.reload} />;
  if (!res.data) return <p className="text-sm text-ink-muted">{t.loading}</p>;
  const { data, meta } = res.data;
  const dir = lang === "ar" ? "rtl" : undefined;
  return (
    <div className="space-y-4">
      <header>
        <h2 className="text-lg ">{t.resources.title}</h2>
        <p className="mt-1 text-sm text-ink-muted">{t.resources.lead}</p>
      </header>
      {data.length === 0 ? (
        <Card><p className="text-sm text-ink-muted">{meta.awaitingClinicalReview > 0 ? t.resources.reviewing : t.resources.empty}</p></Card>
      ) : (
        <>
          {meta.degraded && <p role="status" className="text-xs text-ink-muted">{t.resources.degraded}</p>}
          {groupByProtocol(data).map((group) => (
            <section key={group.protocol} className="space-y-3">
              <h3 className="text-sm ">{t.resources.protocol[group.protocol]}</h3>
              <ul className="grid gap-3 sm:grid-cols-2">
                {group.items.map((r) => {
                  const title = pickLocalized(r.title, lang);
                  return (
                    <li key={r.id}>
                      <Card className="h-full">
                        {t.resources.format[r.format] && <span className="inline-flex rounded-full bg-canvas px-2 py-0.5 text-xs text-ink-muted ring-1 ring-line">{t.resources.format[r.format]}</span>}
                        {isHttpsUrl(r.url) ? <a href={r.url} target="_blank" rel="noopener noreferrer" dir={dir} className="mt-2 block text-teal-800 underline-offset-4 hover:underline">{title}</a> : <p dir={dir} className="mt-2">{title}</p>}
                        {r.summary.en || r.summary.ar ? <p dir={dir} className="mt-1 text-sm">{pickLocalized(r.summary, lang)}</p> : null}
                        <WhySuggested reasons={r.reasons} />
                      </Card>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </>
      )}
    </div>
  );
}

// ---------------------------------------------------------------- safety plan (typed by the family; nothing is ever called)
const emptyPlan = (): SafetyPlan => ({ contacts: [], emergencyNumber: null, warningSigns: [], communication: null, agreedActions: [], reviewedWithProfessional: false });
const lines = (text: string) => text.split("\n").map((s) => s.trim()).filter(Boolean);

export function ChildSafety({ childId }: { childId: string }) {
  const { t } = useFamilyCopy();
  const res = useLoad(() => familyApi.safetyPlan(childId), [childId]);
  if (res.error) return <LoadError error={res.error} retry={res.reload} />;
  if (!res.data) return <p className="text-sm text-ink-muted">{t.loading}</p>;
  const plan = res.data.data ?? emptyPlan();
  return (
    <div className="space-y-4">
      <header>
        <h2 className="text-lg ">{t.safety.title}</h2>
        <p className="mt-1 text-sm text-ink-muted">{t.safety.lead}</p>
      </header>
      <EmergencyPanel plan={plan} clinic={res.data.emergencyResources} />
      {/* key: the form restarts from what the server saved */}
      <SafetyForm key={plan.updatedAt ?? "new"} childId={childId} initial={plan} onSaved={res.reload} />
    </div>
  );
}

function EmergencyPanel({ plan, clinic }: { plan: SafetyPlan; clinic: string[] }) {
  const { t } = useFamilyCopy();
  const numbers = [
    ...(plan.emergencyNumber ? [{ label: t.safety.emergencyNumber, phone: plan.emergencyNumber }] : []),
    ...plan.contacts.map((c) => ({ label: `${c.name} · ${t.safety.role[c.role]}`, phone: c.phone })),
  ];
  return (
    <Card tone="danger">
      <p className="text-sm ">{t.journal.emergency}</p>
      {numbers.length ? (
        <ul className="mt-2 flex flex-wrap gap-2">
          {numbers.map((n) => (
            <li key={`${n.label}-${n.phone}`}>
              <a href={`tel:${n.phone.replace(/[^\d+]/g, "")}`} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-4 text-sm  ring-1 ring-rose-100">
                <Phone className="size-4" aria-hidden /> {n.label}: <span dir="ltr">{n.phone}</span>
              </a>
            </li>
          ))}
        </ul>
      ) : <p className="mt-1 text-sm">{t.overview.noEmergencyNumber}</p>}
      {clinic.length > 0 && (
        <div className="mt-3 text-sm">
          <p className="text-xs ">{t.safety.clinic}</p>
          <ul className="mt-1 space-y-0.5">{clinic.map((c) => <li key={c}>{c}</li>)}</ul>
        </div>
      )}
    </Card>
  );
}

function SafetyForm({ childId, initial, onSaved }: { childId: string; initial: SafetyPlan; onSaved: () => void }) {
  const { t } = useFamilyCopy();
  const [plan, setPlan] = useState(initial);
  const [signs, setSigns] = useState(initial.warningSigns.join("\n"));
  const [actions, setActions] = useState(initial.agreedActions.join("\n"));
  const [note, setNote] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const setContact = (i: number, patch: Partial<SafetyContact>) => setPlan((p) => ({ ...p, contacts: p.contacts.map((c, j) => (j === i ? { ...c, ...patch } : c)) }));

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setNote(null);
    try {
      // Only the editable fields: the server owns updatedAt.
      await familyApi.saveSafetyPlan(childId, { contacts: plan.contacts, communication: plan.communication, reviewedWithProfessional: plan.reviewedWithProfessional, emergencyNumber: plan.emergencyNumber?.trim() || null, warningSigns: lines(signs), agreedActions: lines(actions) });
      setNote({ kind: "ok", text: t.safety.saved });
      onSaved();
    } catch (error) {
      setNote({ kind: "error", text: errorKind(error) === "invalid" ? t.auth.errors.generic : t.error });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card>
      <form onSubmit={save} className="space-y-4">
        <label className="block text-sm font-medium">
          {t.safety.emergencyNumber}
          <input className={inputClass} dir="ltr" inputMode="tel" value={plan.emergencyNumber ?? ""} onChange={(e) => setPlan({ ...plan, emergencyNumber: e.target.value })} />
        </label>

        <fieldset className="space-y-2">
          <legend className="text-sm font-medium">{t.safety.contacts}</legend>
          {plan.contacts.map((c, i) => (
            <div key={i} className="grid gap-2 rounded-xl bg-canvas p-3 sm:grid-cols-[1fr_1fr_auto_auto]">
              <input aria-label={t.safety.name} placeholder={t.safety.name} className={inputClass} value={c.name} onChange={(e) => setContact(i, { name: e.target.value })} />
              <input aria-label={t.safety.phone} placeholder={t.safety.phone} className={inputClass} dir="ltr" inputMode="tel" value={c.phone} onChange={(e) => setContact(i, { phone: e.target.value })} />
              <select aria-label={t.safety.contacts} className={inputClass} value={c.role} onChange={(e) => setContact(i, { role: e.target.value as SafetyContact["role"] })}>
                {(["trusted", "professional", "emergency"] as const).map((r) => <option key={r} value={r}>{t.safety.role[r]}</option>)}
              </select>
              <button type="button" aria-label={t.checkin.remove} onClick={() => setPlan({ ...plan, contacts: plan.contacts.filter((_, j) => j !== i) })} className="inline-flex min-h-11 items-center justify-center rounded-full px-3 text-rose-700 hover:bg-white">
                <Trash2 className="size-4" aria-hidden />
              </button>
            </div>
          ))}
          <SecondaryButton type="button" onClick={() => setPlan({ ...plan, contacts: [...plan.contacts, { name: "", phone: "", role: "trusted" }] })}>
            <Plus className="size-4" aria-hidden /> {t.safety.addContact}
          </SecondaryButton>
        </fieldset>

        <label className="block text-sm font-medium">
          {t.safety.signs}
          <textarea rows={3} className={inputClass} value={signs} onChange={(e) => setSigns(e.target.value)} />
        </label>
        <label className="block text-sm font-medium">
          {t.safety.actions}
          <textarea rows={3} className={inputClass} value={actions} onChange={(e) => setActions(e.target.value)} />
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" className="size-5 accent-teal-700" checked={plan.reviewedWithProfessional} onChange={(e) => setPlan({ ...plan, reviewedWithProfessional: e.target.checked })} />
          {t.safety.reviewed}
        </label>

        <div className="flex flex-wrap items-center gap-3">
          <PrimaryButton type="submit" disabled={busy}>{t.safety.save}</PrimaryButton>
          {note && <Notice kind={note.kind}>{note.text}</Notice>}
        </div>
      </form>
    </Card>
  );
}
