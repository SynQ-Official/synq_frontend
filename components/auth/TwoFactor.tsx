"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { AUTH_TITLE } from "@/components/auth/AuthLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useLanguage } from "@/contexts/LanguageContext";
import { api } from "@/lib/api/client";
import { familyRequest } from "@/lib/family/session";
import { TWO_FACTOR_CODE, twoFactorCopy, twoFactorError } from "@/lib/two-factor";

function CodeForm({ submitLabel, onSubmit }: { submitLabel: string; onSubmit: (code: string) => Promise<void> }) {
  const { siteLanguage } = useLanguage();
  const copy = twoFactorCopy[siteLanguage];
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!TWO_FACTOR_CODE.test(code.trim())) return setError(copy.wrong);
    setBusy(true);
    setError("");
    try {
      await onSubmit(code.trim());
      setCode("");
    } catch (failure) {
      setError(twoFactorError(failure, siteLanguage).message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <form onSubmit={submit} className="flex flex-col gap-3" noValidate>
      <label htmlFor="two-factor-code" className="text-sm font-medium text-ink">{copy.code}</label>
      <Input id="two-factor-code" dir="ltr" autoComplete="one-time-code" autoFocus maxLength={9} value={code} onChange={(event) => setCode(event.target.value)} aria-invalid={!!error} aria-describedby="two-factor-error" />
      <p id="two-factor-error" role="alert" className="text-sm text-rose-700">{error}</p>
      <Button type="submit" disabled={busy || !code.trim()} aria-busy={busy}>{submitLabel}</Button>
    </form>
  );
}

/** The second sign-in step, shown in place of the password form. */
export function TwoFactorStep({ onVerify, onBack }: { onVerify: (code: string) => Promise<void>; onBack: () => void }) {
  const { siteLanguage } = useLanguage();
  const copy = twoFactorCopy[siteLanguage];
  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className={AUTH_TITLE}>{copy.title}</h1>
        <p className="mt-4 text-[1rem] leading-7 text-ink-soft">{copy.lead}</p>
      </div>
      <CodeForm submitLabel={copy.verify} onSubmit={onVerify} />
      <button type="button" onClick={onBack} className="min-h-11 self-start text-sm text-teal-700 underline-offset-4 hover:underline">{copy.back}</button>
    </div>
  );
}

type Setup = { secret: string; qr_code: string };

const CLIENTS = {
  patient: {
    get: () => api.get<{ is2FAEnabled: boolean }>("/auth/2fa"),
    enable: () => api.post<Setup>("/auth/2fa/enable", {}),
    confirm: (token: string) => api.post<{ backup_codes: string[] }>("/auth/2fa/confirm", { token }),
    disable: (token: string) => api.post<unknown>("/auth/2fa/disable", { token }),
  },
  parent: {
    get: () => familyRequest<{ is2FAEnabled: boolean }>("GET", "/parent/auth/2fa"),
    enable: () => familyRequest<Setup>("POST", "/parent/auth/2fa/enable", {}),
    confirm: (token: string) => familyRequest<{ backup_codes: string[] }>("POST", "/parent/auth/2fa/confirm", { token }),
    disable: (token: string) => familyRequest<unknown>("POST", "/parent/auth/2fa/disable", { token }),
  },
};

/** Enrolment, recovery codes and removal, for the signed-in patient or parent. The API enforces everything. */
export function TwoFactorSettings({ account }: { account: keyof typeof CLIENTS }) {
  const { siteLanguage } = useLanguage();
  const copy = twoFactorCopy[siteLanguage];
  const client = CLIENTS[account];
  const [enabled, setEnabled] = useState<boolean | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const [setup, setSetup] = useState<Setup | null>(null);
  const [codes, setCodes] = useState<string[] | null>(null);
  const [disabling, setDisabling] = useState(false);
  const [notice, setNotice] = useState("");
  const [problem, setProblem] = useState("");

  const load = useCallback(() => {
    client.get().then(
      (status) => { setEnabled(status.is2FAEnabled); setLoadFailed(false); },
      () => setLoadFailed(true),
    );
  }, [client]);
  useEffect(load, [load]);

  if (loadFailed) return <p role="alert" className="text-sm text-rose-700">{copy.load} <button type="button" className="underline" onClick={load}>{copy.retry}</button></p>;
  if (enabled === null) return <div className="h-10 animate-pulse rounded-xl bg-surface-muted" aria-hidden />;

  if (codes) {
    return (
      <div className="flex flex-col gap-3">
        <h3 className="text-sm font-medium text-ink">{copy.codesTitle}</h3>
        <p className="text-sm text-ink-soft">{copy.codesBody}</p>
        <ul dir="ltr" className="grid grid-cols-2 gap-2 font-mono text-sm">{codes.map((code) => <li key={code}>{code}</li>)}</ul>
        <Button size="sm" className="self-start" onClick={() => { setCodes(null); setNotice(copy.enabled); }}>{copy.saved}</Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm text-ink-soft">{copy.settingsBody} <strong>{enabled ? copy.on : copy.off}</strong></p>
      <p role="status" className="text-sm text-sage-700">{notice}</p>
      {problem && <p role="alert" className="text-sm text-rose-700">{problem}</p>}
      {!enabled && !setup && (
        <Button size="sm" className="self-start" onClick={() => { setNotice(""); setProblem(""); client.enable().then(setSetup, () => setProblem(copy.failed)); }}>{copy.enable}</Button>
      )}
      {!enabled && setup && (
        <div className="flex flex-col gap-3">
          <p className="text-sm text-ink-soft">{copy.scan}</p>
          {/* eslint-disable-next-line @next/next/no-img-element -- a data: URL produced by the API */}
          <img src={setup.qr_code} alt="" width={180} height={180} className="rounded-xl bg-white p-2" />
          <p className="text-sm">{copy.key}: <code dir="ltr" className="break-all">{setup.secret}</code></p>
          <CodeForm submitLabel={copy.confirm} onSubmit={async (code) => { const done = await client.confirm(code); setEnabled(true); setSetup(null); setCodes(done.backup_codes); }} />
          <button type="button" className="min-h-11 self-start text-sm underline" onClick={() => setSetup(null)}>{copy.cancel}</button>
        </div>
      )}
      {enabled && !disabling && <Button size="sm" variant="outline" className="self-start" onClick={() => { setNotice(""); setDisabling(true); }}>{copy.disable}</Button>}
      {enabled && disabling && (
        <div className="flex flex-col gap-3">
          <p className="text-sm text-ink-soft">{copy.disableLead}</p>
          <CodeForm submitLabel={copy.disable} onSubmit={async (code) => { await client.disable(code); setEnabled(false); setDisabling(false); setNotice(copy.disabled); }} />
          <button type="button" className="min-h-11 self-start text-sm underline" onClick={() => setDisabling(false)}>{copy.cancel}</button>
        </div>
      )}
    </div>
  );
}
