"use client";

import { useState } from "react";
import { FieldError, FormErrorSummary, FormFailureBanner } from "@/components/shared/FormFeedback";
import { defaultCountry } from "@/components/shared/PhoneField";
import { checkPhone } from "@/lib/forms/phone";
import { useFormFlow } from "@/lib/forms/useFormFlow";
import { validationMessage } from "@/lib/i18n/validation";
import { useRouter } from "next/navigation";
import { FileCheck, LogOut, Settings, ShieldCheck, Trash2, UserRound, Users } from "lucide-react";
import { TwoFactorSettings } from "@/components/auth/TwoFactor";
import { twoFactorCopy } from "@/lib/two-factor";
import { useLanguage } from "@/contexts/LanguageContext";
import { ApiError } from "@/lib/api/errors";
import { signInHref } from "@/lib/config/auth-role";
import { familyApi, type ChildLink, type ParentProfile } from "@/lib/family/api";
import { familySignOut } from "@/lib/family/session";
import { clearSosCache } from "@/lib/family/sos";
import { cn } from "@/lib/utils";
import { Badge, Card, CardTitle, Empty, inputClass, LoadError, Notice, PageHeading, PrimaryButton, SecondaryButton, skeletonClass, useFamilyCopy, useLoad } from "./ui";

/** 08 - Parent profile and family settings: profile, consents, and ending access per child (REVOKED is final). */
export function FamilySettings() {
  const { t, lang } = useFamilyCopy();
  const me = useLoad(() => familyApi.me().then((r) => r.data), []);
  const consents = useLoad(() => familyApi.consents().then((r) => r.data), []);
  const children = useLoad(() => familyApi.children().then((r) => r.data), []);
  const date = (iso: string) => new Date(iso).toLocaleDateString(lang === "ar" ? "ar" : "en", { day: "numeric", month: "short", year: "numeric" });

  const sections = [
    { id: "profile", label: t.settings.profile, icon: UserRound },
    { id: "access", label: t.settings.children, icon: Users },
    { id: "consents", label: t.settings.consents, icon: FileCheck },
    { id: "security", label: twoFactorCopy[lang].title, icon: ShieldCheck },
  ];
  const purpose = (code: string) => (t.settings.purposes as Record<string, string>)[code] ?? code;

  return (
    <div className="space-y-5 lg:space-y-6">
      <PageHeading icon={Settings} title={t.settings.title} lead={t.settings.lead} />

      <div className="grid items-start gap-5 xl:grid-cols-[14rem_minmax(0,1fr)] xl:gap-6">
        <nav aria-label={t.settings.title} className="sticky top-6 hidden xl:block">
          <ul className="fam-card space-y-1 p-2">
            {sections.map(({ id, label, icon: Icon }) => (
              <li key={id}><a href={`#${id}`} className="flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium text-ink-soft hover:bg-teal-50 hover:text-ink"><Icon aria-hidden className="size-4 shrink-0 text-teal-700" />{label}</a></li>
            ))}
          </ul>
        </nav>

        <div className="min-w-0 max-w-3xl space-y-5">
          <div id="profile" className="scroll-mt-24">
            {me.error ? <LoadError error={me.error} retry={me.reload} /> : me.data ? <ProfileForm key={me.data.id} profile={me.data} onSaved={me.setData} /> : <div aria-busy aria-label={t.loading} className={cn(skeletonClass, "h-72")} />}
          </div>

          <div id="access" className="scroll-mt-24">
            <Card>
              <CardTitle icon={Users} title={t.settings.children} />
              {children.error ? <LoadError error={children.error} retry={children.reload} />
                : children.data?.length === 0 ? <Empty icon={Users}>{t.home.empty}</Empty> : (
                <ul className="divide-y divide-line">
                  {(children.data ?? []).map((link) => <AccessRow key={link.childId} link={link} onChange={() => { children.reload(); consents.reload(); }} />)}
                </ul>
              )}
            </Card>
          </div>

          <div id="consents" className="scroll-mt-24">
            <Card>
              <CardTitle icon={FileCheck} title={t.settings.consents} />
              {consents.error ? <LoadError error={consents.error} retry={consents.reload} /> : (
                <ul className="divide-y divide-line text-sm">
                  {(consents.data ?? []).map((c) => (
                    <li key={c.id} className="flex flex-wrap items-center justify-between gap-2 py-3 first:pt-0">
                      <span>{c.childFirstName ? `${c.childFirstName} · ` : ""}{purpose(c.purpose)} <span className="text-ink-muted">(v{c.version})</span></span>
                      <Badge tone={c.withdrawnAt ? "neutral" : "sage"}>
                        {c.withdrawnAt ? `${t.settings.withdrawn} ${date(c.withdrawnAt)}` : `${t.settings.granted} ${date(c.grantedAt)}`}
                      </Badge>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          </div>

          <div id="security" className="scroll-mt-24">
            <Card>
              <CardTitle icon={ShieldCheck} title={twoFactorCopy[lang].title} />
              <TwoFactorSettings account="parent" />
            </Card>
          </div>

          <MobileSignOut />
          <DeleteAccount />
        </div>
      </div>
    </div>
  );
}

/** Small screens have no rail, so signing out of the parent session lives here. */
function MobileSignOut() {
  const { t } = useFamilyCopy();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const signOut = async () => {
    setBusy(true);
    await familySignOut().catch(() => undefined);
    clearSosCache();
    router.replace(signInHref("parent"));
  };
  return <SecondaryButton className="w-full lg:hidden" disabled={busy} aria-busy={busy} onClick={() => void signOut()}><LogOut aria-hidden className="rtl:-scale-x-100" />{t.signOut}</SecondaryButton>;
}
function ProfileForm({ profile, onSaved }: { profile: ParentProfile; onSaved: (p: ParentProfile) => void }) {
  const { t } = useFamilyCopy();
  const { setLanguage, siteLanguage } = useLanguage();
  const [form, setForm] = useState({ firstName: profile.firstName, lastName: profile.lastName, phone: profile.phoneNumber ?? "", lang: profile.language === "AR" ? "ar" as const : "en" as const });
  const [saved, setSaved] = useState(false);
  const flow = useFormFlow({
    firstName: { id: "parent-first-name", label: t.auth.firstName },
    lastName: { id: "parent-last-name", label: t.auth.lastName },
    phone: { id: "parent-phone", label: t.auth.phone },
  });
  const edit = (patch: Partial<typeof form>) => {
    for (const key of Object.keys(patch) as (keyof typeof patch)[]) if (key !== "lang") flow.clear(key);
    setSaved(false);
    setForm((f) => ({ ...f, ...patch }));
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(false);
    // An emptied phone clears it; a typed one must be a real number, sent as E.164.
    const phone = form.phone.trim() ? checkPhone(form.phone, "contact", defaultCountry()) : null;
    if (flow.reject({ ...(phone && !phone.ok && { phone: validationMessage(phone.code, siteLanguage) }) })) return;
    const result = await flow.run(() => familyApi.updateMe({ firstName: form.firstName.trim(), lastName: form.lastName.trim(), phone: phone?.ok ? phone.phone : null, lang: form.lang }));
    if (!result.ok) return;
    onSaved(result.value.data);
    setLanguage(form.lang);
    setSaved(true);
  };

  return (
    <Card>
      <CardTitle icon={UserRound} title={t.settings.profile} subtitle={<span dir="ltr">{profile.email}</span>} />
      <form onSubmit={save} className="grid gap-4 sm:grid-cols-2">
        <label className="text-sm font-medium">{t.auth.firstName}<input required maxLength={60} className={inputClass} value={form.firstName} onChange={(e) => edit({ firstName: e.target.value })} {...flow.props("firstName")} /><FieldError id="parent-first-name" message={flow.errors.firstName} /></label>
        <label className="text-sm font-medium">{t.auth.lastName}<input required maxLength={60} className={inputClass} value={form.lastName} onChange={(e) => edit({ lastName: e.target.value })} {...flow.props("lastName")} /><FieldError id="parent-last-name" message={flow.errors.lastName} /></label>
        <label className="text-sm font-medium">{t.auth.phone}<input className={inputClass} dir="ltr" inputMode="tel" placeholder="+216 20 123 456" value={form.phone} onChange={(e) => edit({ phone: e.target.value })} {...flow.props("phone")} /><FieldError id="parent-phone" message={flow.errors.phone} /></label>
        <label className="text-sm font-medium">{t.language}
          <select className={inputClass} value={form.lang} onChange={(e) => edit({ lang: e.target.value === "ar" ? "ar" : "en" })}>
            <option value="en">English</option>
            <option value="ar">العربية</option>
          </select>
        </label>
        <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
          <FormErrorSummary items={flow.items} attempt={flow.attempt} className="w-full" />
          <FormFailureBanner failure={flow.failure} className="w-full" />
          <PrimaryButton type="submit" disabled={flow.saving} aria-busy={flow.saving}>{t.settings.save}</PrimaryButton>
          {saved && <Notice kind="ok">{t.safety.saved}</Notice>}
        </div>
      </form>
    </Card>
  );
}

function AccessRow({ link, onChange }: { link: ChildLink; onChange: () => void }) {
  const { t } = useFamilyCopy();
  const ended = link.status === "REVOKED";

  return (
    <li className="space-y-3 py-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-medium">{link.firstName} <span className="text-sm text-ink-muted">· {t.status[link.status]}</span></p>
        {!ended && <WithdrawRequest link={link} onDone={onChange} confirmText={link.autonomous ? t.autonomous.endConfirm : undefined} />}
      </div>
      {link.status === "ACTIVE" && <SharingSwitch childId={link.childId} firstName={link.firstName} />}
    </li>
  );
}

/** Opt-in, off by default: a trend-only alert to the clinician. The journal text is never part of it. */
function SharingSwitch({ childId, firstName }: { childId: string; firstName: string | null }) {
  const { t, lang } = useFamilyCopy();
  const sharing = useLoad(() => familyApi.sharing(childId).then((r) => r.data), [childId]);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const on = sharing.data?.shareWellbeingWithClinician === true;
  const label = t.sharing.title(firstName ?? "");
  const date = (iso: string) => new Date(iso).toLocaleDateString(lang === "ar" ? "ar" : "en", { day: "numeric", month: "short", year: "numeric" });

  const toggle = async () => {
    if (!sharing.data) return;
    setBusy(true);
    setFailed(false);
    try {
      const { data } = await familyApi.setSharing(childId, !on);
      sharing.setData(data);
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  };

  if (sharing.error) return <LoadError error={sharing.error} retry={sharing.reload} />;
  return (
    <div className="space-y-2 fam-inset p-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm font-medium">{label}</p>
        <div className="flex items-center gap-2">
          <span className="text-xs text-ink-muted">{on ? t.sharing.on : t.sharing.off}</span>
          <button type="button" role="switch" aria-checked={on} aria-label={label} disabled={!sharing.data || busy} onClick={() => void toggle()}
            className={cn("relative inline-flex h-7 w-12 shrink-0 items-center rounded-full ring-1 transition focus-visible:outline-2 focus-visible:outline-teal-500 disabled:opacity-50", on ? "bg-teal-700 ring-teal-700" : "bg-line-strong ring-line-strong")}>
            <span aria-hidden className={cn("inline-block size-5 rounded-full bg-white shadow transition-transform", on ? "translate-x-6 rtl:-translate-x-6" : "translate-x-1 rtl:-translate-x-1")} />
          </button>
        </div>
      </div>
      <p className="text-xs leading-relaxed text-ink-muted">{t.sharing.consent}</p>
      {on && sharing.data?.grantedAt && <p className="text-xs text-sage-700">{t.sharing.since(date(sharing.data.grantedAt))}</p>}
      {failed && <Notice kind="error">{t.sharing.error}</Notice>}
    </div>
  );
}

/** Ends the family access for a child after a confirm step. Used by Settings (ends access) and the home card (cancels a request). */
export function WithdrawRequest({ link, onDone, label, confirmText }: { link: ChildLink; onDone: () => void; label?: string; confirmText?: string }) {
  const { t } = useFamilyCopy();
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  const withdraw = async () => {
    setBusy(true);
    setFailed(false);
    try {
      await familyApi.withdraw(link.childId);
      onDone();
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
      setConfirming(false);
    }
  };

  return (
    <div className="flex flex-col items-start gap-2">
      {!confirming && <SecondaryButton onClick={() => setConfirming(true)}>{label ?? t.settings.withdraw}</SecondaryButton>}
      {confirming && (
        <div className="max-w-md rounded-xl border border-rose-100 bg-rose-50 p-3 text-sm">
          <p>{confirmText ?? t.settings.withdrawConfirm}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <PrimaryButton className="bg-rose-700 hover:bg-rose-800" disabled={busy} onClick={withdraw}>{label ?? t.settings.withdraw}</PrimaryButton>
            <SecondaryButton onClick={() => setConfirming(false)}>{t.addChild.cancel}</SecondaryButton>
          </div>
        </div>
      )}
      {failed && <Notice kind="error">{t.error}</Notice>}
    </div>
  );
}

/** Closes the parent account: password re-entry, then sign out and back to the parent sign-in. */
function DeleteAccount() {
  const { t } = useFamilyCopy();
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<"wrong" | "generic" | null>(null);

  const remove = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password) return;
    setBusy(true);
    setError(null);
    try {
      await familyApi.deleteAccount(password);
    } catch (err) {
      setError(err instanceof ApiError && err.status === 400 && err.code === "INVALID_PASSWORD" ? "wrong" : "generic");
      setBusy(false);
      return;
    }
    await familySignOut().catch(() => undefined);
    router.replace(signInHref("parent"));
  };

  return (
    // Closed by default: leaving is always possible, never in the way.
    <details className="fam-card group p-5">
      <summary className="flex min-h-11 cursor-pointer items-center gap-3 text-sm font-medium text-rose-700">
        <Trash2 aria-hidden className="size-4" />{t.settings.deleteTitle}
      </summary>
      <p className="mt-3 text-sm text-ink-muted">{t.settings.deleteLead}</p>
      <ul className="mt-3 list-disc space-y-1 ps-5 text-sm">
        {t.settings.deletePoints.map((point) => <li key={point}>{point}</li>)}
      </ul>
      <form onSubmit={remove} className="mt-4 grid gap-4 sm:max-w-md">
        <label className="text-sm font-medium">{t.settings.deletePassword}
          <input type="password" autoComplete="current-password" required className={inputClass} value={password} onChange={(e) => setPassword(e.target.value)} />
        </label>
        {error && <Notice kind="error">{error === "wrong" ? t.settings.passwordWrong : t.error}</Notice>}
        <div>
          <PrimaryButton type="submit" className="bg-rose-700 hover:bg-rose-800" disabled={busy || !password}>{t.settings.deleteConfirm}</PrimaryButton>
        </div>
      </form>
    </details>
  );
}
