"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { defaultCountry } from "@/components/shared/PhoneField";
import { FormErrorSummary, FormFailureBanner } from "@/components/shared/FormFeedback";
import { checkPhone } from "@/lib/forms/phone";
import { useFormFlow } from "@/lib/forms/useFormFlow";
import { validationMessage } from "@/lib/i18n/validation";
import { FAMILY_HOME, roleDestination, signInHref } from "@/lib/config/auth-role";
import { FAMILY_TERMS_VERSION } from "@/lib/family/copy";
import { familyRegister } from "@/lib/family/session";
import { AUTH_CARD, AUTH_TITLE } from "@/components/auth/AuthLayout";
import { PasswordChecklist, passwordMeetsPolicy, passwordTooLong } from "@/components/auth/PasswordChecklist";
import { FormField, IconInput } from "@/components/shared/FormField";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Lock, Mail, Phone, UserRound } from "lucide-react";
import { useFamilyCopy } from "./ui";

/**
 * Parent registration. Signing in is not here: the one canonical sign-in page is `/auth/signin?role=parent`
 * (`/family/sign-in` only redirects to it), so there is a single login form for both account types.
 */
export function FamilyAuth() {
  const { t, lang } = useFamilyCopy();
  const router = useRouter();
  const params = useSearchParams();
  const [form, setForm] = useState({ email: "", password: "", firstName: "", lastName: "", phone: "", terms: false });
  const { siteLanguage } = useLanguage();
  const flow = useFormFlow({
    firstName: { id: "family-first-name", label: t.auth.firstName },
    lastName: { id: "family-last-name", label: t.auth.lastName },
    email: { id: "family-email", label: t.auth.email },
    password: { id: "family-register-password", label: t.auth.password },
    phone: { id: "family-phone", label: t.auth.phone },
    terms: { id: "family-terms", label: t.auth.terms },
  });
  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => {
    flow.clear(key);
    setForm((f) => ({ ...f, [key]: e.target.type === "checkbox" ? e.target.checked : e.target.value }));
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    // The phone is optional; when given it must be a real number, sent as E.164 (a national number is read for the app's default country).
    const phone = form.phone.trim() ? checkPhone(form.phone, "contact", defaultCountry()) : null;
    if (flow.reject({
      ...(!passwordMeetsPolicy(form.password) && { password: t.auth.errors.password }),
      ...(passwordMeetsPolicy(form.password) && passwordTooLong(form.password) && { password: t.auth.errors.passwordTooLong }),
      ...(phone && !phone.ok && { phone: validationMessage(phone.code, siteLanguage) }),
      ...(!form.terms && { terms: t.auth.errors.terms }),
    })) return;
    const result = await flow.run(async () => {
      await familyRegister({ email: form.email.trim(), password: form.password, firstName: form.firstName.trim(), lastName: form.lastName.trim(), phone: phone?.ok ? phone.phone : undefined, lang, termsVersion: FAMILY_TERMS_VERSION });
    });
    if (!result.ok) {
      // An existing account is the email field's to say, in the parent's words.
      if (result.failure?.kind === "conflict") flow.reject({ email: t.auth.errors.exists });
      return;
    }
    // Only the parent's own area: a redirect can never send a parent into the patient app.
    router.replace(roleDestination("parent", params.get("redirect")) ?? FAMILY_HOME);
  };

  return (
    // The same card and display title as the patient sign-in: one auth system, two account types.
    <div className={AUTH_CARD}>
      <h1 className={cn(AUTH_TITLE, "text-balance")}>{t.auth.registerTitle}</h1>
      <p className="mt-4 text-[1rem] leading-7 text-ink-soft">{t.auth.registerLead}</p>
      <div className="mt-7">
        <form onSubmit={submit} className="space-y-5" noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField id="family-first-name" label={t.auth.firstName} error={flow.errors.firstName}>
              <IconInput id="family-first-name" icon={UserRound} invalid={flow.invalid("firstName")} required autoComplete="given-name" value={form.firstName} onChange={set("firstName")} />
            </FormField>
            <FormField id="family-last-name" label={t.auth.lastName} error={flow.errors.lastName}>
              <IconInput id="family-last-name" icon={UserRound} invalid={flow.invalid("lastName")} required autoComplete="family-name" value={form.lastName} onChange={set("lastName")} />
            </FormField>
          </div>
          <FormField id="family-email" label={t.auth.email} error={flow.errors.email}>
              <IconInput id="family-email" icon={Mail} invalid={flow.invalid("email")} type="email" inputMode="email" required dir="ltr" autoComplete="email" value={form.email} onChange={set("email")} />
            </FormField>
          <div>
            <FormField id="family-register-password" label={t.auth.password} error={flow.errors.password}>
              <IconInput id="family-register-password" icon={Lock} invalid={flow.invalid("password")} type="password" required dir="ltr" autoComplete="new-password" aria-describedby="family-register-password-rules" value={form.password} onChange={set("password")} />
            </FormField>
            <PasswordChecklist id="family-register-password-rules" value={form.password} copy={t.auth.passwordRules} />
          </div>
          <FormField id="family-phone" label={t.auth.phone} error={flow.errors.phone}>
              <IconInput id="family-phone" icon={Phone} invalid={flow.invalid("phone")} placeholder="+216 20 123 456" type="tel" dir="ltr" autoComplete="tel" value={form.phone} onChange={set("phone")} />
            </FormField>
          <label className="flex min-h-11 cursor-pointer items-start gap-3 text-[0.9375rem] leading-6 text-ink-soft">
            <input id="family-terms" type="checkbox" aria-invalid={flow.invalid("terms") || undefined} aria-describedby={flow.invalid("terms") ? "family-terms-error" : undefined} className="mt-1 size-[1.125rem] shrink-0 accent-teal-700" checked={form.terms} onChange={set("terms")} /> {t.auth.terms}
          </label>
          {flow.errors.terms && <p id="family-terms-error" role="alert" className="text-[0.8125rem] leading-5 text-rose-700">{flow.errors.terms}</p>}
          <FormErrorSummary items={flow.items} attempt={flow.attempt} />
          <FormFailureBanner failure={flow.failure} />
          <Button type="submit" variant="auth" size="lg" disabled={flow.saving} aria-busy={flow.saving} className="min-h-14">{t.auth.submitRegister}</Button>
        </form>
      </div>
      <div className="mt-6 flex flex-col gap-1 border-t border-line-strong pt-5 text-[0.9375rem]">
        <Link className="inline-flex min-h-11 items-center text-teal-700 underline-offset-4 hover:underline" href={signInHref("parent", params.get("redirect"))}>{t.auth.toSignIn}</Link>
        <Link className="inline-flex min-h-11 items-center text-ink-muted underline-offset-4 hover:underline" href={signInHref("patient")}>{t.auth.patientLink}</Link>
      </div>
    </div>
  );
}
