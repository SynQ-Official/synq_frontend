"use client";

import { useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { FieldError, FormErrorSummary, FormFailureBanner } from "@/components/shared/FormFeedback";
import { defaultCountry } from "@/components/shared/PhoneField";
import { checkPhone } from "@/lib/forms/phone";
import { useFormFlow, type FieldDef } from "@/lib/forms/useFormFlow";
import { validationMessage } from "@/lib/i18n/validation";
import { BookOpen, Phone, Plus, Siren, Sparkles, Trash2 } from "lucide-react";
import { familyApi, type SafetyContact, type SafetyPlan, type SupportItem } from "@/lib/family/api";
import { groupByProtocol, isHttpsUrl, pickLocalized } from "@/lib/family/logic";
import { Badge, Card, CardTitle, Empty, inputClass, LoadError, Notice, PrimaryButton, SecondaryButton, SectionHeading, useAutonomousSpace, useFamilyCopy, useLoad } from "./ui";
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
  const block = (title: string, icon: typeof Sparkles, items: SupportItem[]) => (
    <Card className="h-full">
      <CardTitle icon={icon} title={title} />
      {items.length === 0 ? <Empty icon={icon}>{empty}</Empty> : (
        <ul className="space-y-2.5">
          {items.slice(0, 4).map((i) => (
            <li key={i.id} className="fam-inset p-3.5">
              {isHttpsUrl(i.url) ? <a href={i.url} target="_blank" rel="noopener noreferrer" dir={dir} className="text-sm font-medium text-teal-800 underline-offset-4 hover:underline">{pickLocalized(i.title, lang)}</a> : <p dir={dir} className="text-sm font-medium">{pickLocalized(i.title, lang)}</p>}
              <p dir={dir} className="mt-1 text-sm leading-relaxed text-ink-soft">{pickLocalized(i.summary, lang)}</p>
              <WhySuggested reasons={i.reasons} />
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
  return <div className="grid gap-4 md:grid-cols-2">{block(t.method.activities, Sparkles, activities)}{block(t.method.resources, BookOpen, resources)}</div>;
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
      <SectionHeading title={t.resources.title} lead={t.resources.lead} />
      {data.length === 0 ? (
        <Empty icon={BookOpen}>{meta.awaitingClinicalReview > 0 ? t.resources.reviewing : t.resources.empty}</Empty>
      ) : (
        <>
          {meta.degraded && <p role="status" className="text-xs text-ink-muted">{t.resources.degraded}</p>}
          {groupByProtocol(data).map((group) => (
            <section key={group.protocol} className="space-y-3">
              <h3 className="text-sm font-semibold">{t.resources.protocol[group.protocol]}</h3>
              <ul className="grid gap-3 sm:grid-cols-2">
                {group.items.map((r) => {
                  const title = pickLocalized(r.title, lang);
                  return (
                    <li key={r.id}>
                      <Card className="h-full">
                        {t.resources.format[r.format] && <Badge>{t.resources.format[r.format]}</Badge>}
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
  const autonomous = useAutonomousSpace();
  const res = useLoad(() => familyApi.safetyPlan(childId), [childId]);
  if (res.error) return <LoadError error={res.error} retry={res.reload} />;
  if (!res.data) return <p className="text-sm text-ink-muted">{t.loading}</p>;
  const plan = res.data.data ?? emptyPlan();
  return (
    <div className="space-y-4">
      <SectionHeading title={t.safety.title} lead={autonomous ? t.autonomous.safetyLead : t.safety.lead} />
      <EmergencyPanel plan={plan} clinic={res.data.emergencyResources} />
      {/* key: the form restarts from what the server saved */}
      <SafetyForm key={plan.updatedAt ?? "new"} childId={childId} initial={plan} onSaved={res.reload} />
    </div>
  );
}

function EmergencyPanel({ plan, clinic }: { plan: SafetyPlan; clinic: string[] }) {
  const { t } = useFamilyCopy();
  const autonomous = useAutonomousSpace();
  const numbers = [
    ...(plan.emergencyNumber ? [{ label: t.safety.emergencyNumber, phone: plan.emergencyNumber }] : []),
    ...plan.contacts.map((c) => ({ label: `${c.name} · ${t.safety.role[c.role]}`, phone: c.phone })),
  ];
  return (
    <Card tone="danger">
      <CardTitle icon={Siren} tone="rose" title={t.journal.emergency} />
      {numbers.length ? (
        <ul className="grid gap-2.5 sm:grid-cols-2 xl:grid-cols-3">
          {numbers.map((n) => (
            <li key={`${n.label}-${n.phone}`}>
              <a href={`tel:${n.phone.replace(/[^\d+]/g, "")}`} className="flex min-h-16 items-center gap-3 rounded-2xl border border-rose-100 bg-white p-3 transition-colors hover:border-rose-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-500">
                <span aria-hidden className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-rose-700 text-white"><Phone className="size-4" /></span>
                <span className="min-w-0">
                  <span className="block text-xs text-ink-muted">{n.label}</span>
                  <span dir="ltr" className="block text-lg font-semibold tabular-nums text-ink">{n.phone}</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      ) : <p className="text-sm">{t.overview.noEmergencyNumber}</p>}
      {clinic.length > 0 && (
        <div className="mt-4 text-sm">
          <p className="text-xs font-medium">{autonomous ? t.autonomous.safetyClinic : t.safety.clinic}</p>
          <ul className="mt-1 space-y-0.5">{clinic.map((c) => <li key={c}>{c}</li>)}</ul>
        </div>
      )}
    </Card>
  );
}
function SafetyForm({ childId, initial, onSaved }: { childId: string; initial: SafetyPlan; onSaved: () => void }) {
  const { t } = useFamilyCopy();
  const autonomous = useAutonomousSpace();
  const [plan, setPlan] = useState(initial);
  const [signs, setSigns] = useState(initial.warningSigns.join("\n"));
  const [actions, setActions] = useState(initial.agreedActions.join("\n"));
  const { siteLanguage } = useLanguage();
  const [saved, setSaved] = useState(false);
  // One entry per phone the form holds: the plan's emergency number, then each contact's name and phone.
  const fields: Record<string, FieldDef> = { emergency: { id: "safety-emergency", label: t.safety.emergencyNumber, api: "emergencyNumber" } };
  plan.contacts.forEach((_, i) => {
    fields[`name${i}`] = { id: `safety-contact-${i}-name`, label: t.safety.name, api: `contacts.${i}.name` };
    fields[`phone${i}`] = { id: `safety-contact-${i}-phone`, label: `${t.safety.phone} ${i + 1}`, api: `contacts.${i}.phone` };
  });
  const flow = useFormFlow(fields);
  const setContact = (i: number, patch: Partial<SafetyContact>) => {
    flow.clear(`name${i}`);
    flow.clear(`phone${i}`);
    setSaved(false);
    setPlan((p) => ({ ...p, contacts: p.contacts.map((c, j) => (j === i ? { ...c, ...patch } : c)) }));
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(false);
    // Every number is checked as the API checks it and sent as E.164: a person's number must be real, the plan's emergency
    // number and a contact whose role is "emergency" may also be a short code (190). A national number is read for the app's default country.
    const country = defaultCountry();
    const emergency = plan.emergencyNumber?.trim() ? checkPhone(plan.emergencyNumber, "emergency", country) : null;
    const contacts = plan.contacts.map((c) => ({ c, verdict: checkPhone(c.phone, c.role === "emergency" ? "emergency" : "contact", country) }));
    if (flow.reject({
      ...(emergency && !emergency.ok && { emergency: validationMessage(emergency.code, siteLanguage) }),
      ...Object.fromEntries(contacts.flatMap(({ verdict }, i) => (verdict.ok ? [] : [[`phone${i}`, validationMessage(verdict.code, siteLanguage)]]))),
    })) return;
    const result = await flow.run(async () => {
      // Only the editable fields: the server owns updatedAt.
      await familyApi.saveSafetyPlan(childId, { contacts: contacts.map(({ c, verdict }) => ({ ...c, phone: verdict.ok ? verdict.phone : c.phone })), communication: plan.communication, reviewedWithProfessional: plan.reviewedWithProfessional, emergencyNumber: emergency?.ok ? emergency.phone : null, warningSigns: lines(signs), agreedActions: lines(actions) });
    });
    if (!result.ok) return;
    setSaved(true);
    onSaved();
  };

  return (
    <Card>
      <form onSubmit={save} className="space-y-4">
        <label className="block text-sm font-medium">
          {t.safety.emergencyNumber}
          <input className={inputClass} dir="ltr" inputMode="tel" placeholder="190" value={plan.emergencyNumber ?? ""} onChange={(e) => { flow.clear("emergency"); setSaved(false); setPlan({ ...plan, emergencyNumber: e.target.value }); }} {...flow.props("emergency")} />
          <FieldError id="safety-emergency" message={flow.errors.emergency} />
        </label>

        <fieldset className="space-y-2">
          <legend className="text-sm font-medium">{t.safety.contacts}</legend>
          {plan.contacts.map((c, i) => (
            <div key={i} className="fam-inset grid gap-2 p-3 sm:grid-cols-[1fr_1fr_auto_auto]">
              <div className="min-w-0"><input aria-label={t.safety.name} placeholder={t.safety.name} className={inputClass} value={c.name} onChange={(e) => setContact(i, { name: e.target.value })} {...flow.props(`name${i}`)} /><FieldError id={`safety-contact-${i}-name`} message={flow.errors[`name${i}`]} /></div>
              <div className="min-w-0"><input aria-label={t.safety.phone} placeholder="+216 20 123 456" className={inputClass} dir="ltr" inputMode="tel" value={c.phone} onChange={(e) => setContact(i, { phone: e.target.value })} {...flow.props(`phone${i}`)} /><FieldError id={`safety-contact-${i}-phone`} message={flow.errors[`phone${i}`]} /></div>
              <select aria-label={t.safety.contacts} className={inputClass} value={c.role} onChange={(e) => setContact(i, { role: e.target.value as SafetyContact["role"] })}>
                {(["trusted", "professional", "emergency"] as const).map((r) => <option key={r} value={r}>{t.safety.role[r]}</option>)}
              </select>
              <button type="button" aria-label={t.checkin.remove} onClick={() => setPlan({ ...plan, contacts: plan.contacts.filter((_, j) => j !== i) })} className="inline-flex min-h-11 items-center justify-center rounded-lg px-3 text-rose-700 hover:bg-rose-50">
                <Trash2 className="size-4" aria-hidden />
              </button>
            </div>
          ))}
          <SecondaryButton type="button" onClick={() => setPlan({ ...plan, contacts: [...plan.contacts, { name: "", phone: "", role: "trusted" }] })}>
            <Plus className="size-4" aria-hidden /> {t.safety.addContact}
          </SecondaryButton>
        </fieldset>

        <div className="grid gap-4 lg:grid-cols-2">
          <label className="block text-sm font-medium">
            {autonomous ? t.autonomous.signs : t.safety.signs}
            <textarea rows={3} className={inputClass} value={signs} onChange={(e) => setSigns(e.target.value)} />
          </label>
          <label className="block text-sm font-medium">
            {t.safety.actions}
            <textarea rows={3} className={inputClass} value={actions} onChange={(e) => setActions(e.target.value)} />
          </label>
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" className="size-5 accent-teal-700" checked={plan.reviewedWithProfessional} onChange={(e) => setPlan({ ...plan, reviewedWithProfessional: e.target.checked })} />
          {t.safety.reviewed}
        </label>

        <div className="flex flex-wrap items-center gap-3">
          <FormErrorSummary items={flow.items} attempt={flow.attempt} className="w-full" />
          <FormFailureBanner failure={flow.failure} className="w-full" />
          <PrimaryButton type="submit" disabled={flow.saving} aria-busy={flow.saving}>{t.safety.save}</PrimaryButton>
          {saved && <Notice kind="ok">{t.safety.saved}</Notice>}
        </div>
      </form>
    </Card>
  );
}
