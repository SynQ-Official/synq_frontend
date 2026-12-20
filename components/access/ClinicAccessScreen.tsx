"use client";

import { Alert, Card, LINK_CLASS, SubmitLabel } from "@/components/auth/PasswordResetScreens";
import { FormField, IconInput } from "@/components/shared/FormField";
import { LocaleLink as Link } from "@/components/shared/LocaleLink";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useLanguage } from "@/contexts/LanguageContext";
import {
  CLINIC_ACCESS_MAX,
  clinicAccessApi,
  invalidClinicAccessFields,
  type ClinicAccessCheckedField,
  type ClinicAccessField,
  type ClinicAccessInput,
} from "@/lib/api/clinic-access";
import { ApiError } from "@/lib/api/client";
import { FormErrorSummary } from "@/components/shared/FormFeedback";
import { checkPhone } from "@/lib/forms/phone";
import { validationMessage } from "@/lib/i18n/validation";
import { PSY_APP_URL, ROUTES } from "@/lib/config/routes";
import { accessCopy } from "@/lib/i18n/access";
import { Building2, CircleCheck, ExternalLink, Mail, Phone, ShieldAlert, UserRound } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";

const EMPTY: ClinicAccessInput = { fullName: "", email: "", clinicName: "", country: "", phone: "", message: "" };

const TEXT_FIELDS = [
  { name: "fullName", icon: UserRound, type: "text", autoComplete: "name", ltr: false, required: true },
  { name: "email", icon: Mail, type: "email", autoComplete: "email", ltr: true, required: true },
  { name: "clinicName", icon: Building2, type: "text", autoComplete: "organization", ltr: false, required: true },
  { name: "phone", icon: Phone, type: "tel", autoComplete: "tel", ltr: true, required: false },
] as const;

const id = (field: ClinicAccessField) => `clinic-${field}`;
const CHECKED: readonly string[] = ["fullName", "email", "clinicName", "phone", "country"];

/**
 * /clinic-access: a clinic or clinician asks the SynQ team for access; the request lands in the back office. Once the
 * clinician app's address is configured (NEXT_PUBLIC_PSY_URL), a link to its sign-up is offered as well.
 */
export function ClinicAccessScreen() {
  const { language: appLanguage, siteLanguage: language, direction } = useLanguage();
  const copy = accessCopy[language].clinic;
  const form = copy.form;
  const signUpHref = PSY_APP_URL ? `${PSY_APP_URL}/signup` : null;
  const [values, setValues] = useState(EMPTY);
  const [invalid, setInvalid] = useState<ClinicAccessCheckedField[]>([]);
  const [failure, setFailure] = useState<keyof typeof form.failures | null>(null);
  /** What the API said about a field, by its stable code (in the page's language), over the form's generic line. */
  const [refused, setRefused] = useState<Partial<Record<ClinicAccessCheckedField, string>>>({});
  const [pending, setPending] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [sent, setSent] = useState(false);
  const sentRef = useRef<HTMLDivElement>(null);

  // The form is replaced by the confirmation: keep keyboard and screen-reader focus on it.
  useEffect(() => {
    if (sent) sentRef.current?.focus();
  }, [sent]);

  const set = (field: ClinicAccessField, value: string) => {
    setValues((current) => ({ ...current, [field]: value }));
    setInvalid((current) => current.filter((name) => name !== field));
  };
  const error = (field: ClinicAccessCheckedField) => {
    if (!invalid.includes(field)) return null;
    if (refused[field]) return refused[field];
    // A phone says what is wrong with it (no country code, wrong length, no such number), not just "invalid".
    const phone = field === "phone" ? checkPhone(values.phone, "contact", values.country || "TN") : null;
    return phone && !phone.ok ? validationMessage(phone.code, language) : form.errors[field];
  };

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const wrong = invalidClinicAccessFields(values);
    setInvalid(wrong);
    if (wrong.length) setAttempt((n) => n + 1);
    setRefused({});
    setFailure(null);
    if (wrong.length) return document.getElementById(id(wrong[0]))?.focus();
    setPending(true);
    try {
      await clinicAccessApi.send(values, appLanguage === "ar" ? "AR" : "EN");
      setSent(true);
    } catch (caught) {
      const status = caught instanceof ApiError ? caught.status : 0;
      setFailure(status === 429 ? "rateLimited" : status === 400 ? "rejected" : "unavailable");
      // The API names what it refused: mark those fields, say why, and put the keyboard on the first.
      const named = caught instanceof ApiError && status === 400 ? caught.fieldErrors.filter((e) => CHECKED.includes(e.field as ClinicAccessCheckedField)) : [];
      if (named.length) {
        setAttempt((n) => n + 1);
        setInvalid(named.map((e) => e.field as ClinicAccessCheckedField));
        setRefused(Object.fromEntries(named.map((e) => [e.field, validationMessage(e.code, language)])));
        document.getElementById(id(named[0].field as ClinicAccessField))?.focus();
      }
    } finally {
      setPending(false);
    }
  }

  return (
    <Card title={copy.title}>
      {sent ? (
        <div ref={sentRef} tabIndex={-1} role="status" className="flex items-start gap-3 rounded-xl border border-sage-100 bg-sage-50 px-4 py-4 outline-none">
          <CircleCheck className="mt-0.5 size-5 shrink-0 text-sage-700" aria-hidden />
          <div>
            <p className="text-base font-medium leading-6 text-ink">{form.sentTitle}</p>
            <p className="mt-1 text-base leading-7 text-ink-soft">
              {form.sentBody} <bdi dir="ltr" className="break-all font-medium text-ink">{values.email.trim()}</bdi>
            </p>
          </div>
        </div>
      ) : (
        <>
          <p className="text-base leading-7 text-ink-soft">{copy.body}</p>
          <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
            <div className="grid gap-4 md:grid-cols-2">
              {TEXT_FIELDS.map(({ name, icon, type, autoComplete, ltr, required }) => (
                <FormField key={name} id={id(name)} label={form.labels[name]} error={error(name)}>
                  <IconInput
                    id={id(name)}
                    name={name}
                    icon={icon}
                    type={type}
                    dir={ltr ? "ltr" : undefined}
                    autoComplete={autoComplete}
                    required={required}
                    maxLength={CLINIC_ACCESS_MAX[name]}
                    value={values[name]}
                    invalid={invalid.includes(name)}
                    onChange={(event) => set(name, event.target.value)}
                  />
                </FormField>
              ))}
              <FormField id={id("country")} label={form.labels.country} error={error("country")} className="md:col-span-2">
                <Select dir={direction} value={values.country} onValueChange={(value) => set("country", value)}>
                  <SelectTrigger
                    id={id("country")}
                    aria-required
                    aria-invalid={invalid.includes("country") || undefined}
                    aria-describedby={invalid.includes("country") ? `${id("country")}-error` : undefined}
                    className="h-12 rounded-control border-line-strong bg-white px-4 text-[0.9375rem] text-ink aria-[invalid=true]:border-rose"
                  >
                    <SelectValue placeholder={form.countryPlaceholder} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="TN">{form.countries.TN}</SelectItem>
                  </SelectContent>
                </Select>
              </FormField>
            </div>
            <FormField id={id("message")} label={form.labels.message}>
              <Textarea
                id={id("message")}
                name="message"
                dir="auto"
                rows={4}
                maxLength={CLINIC_ACCESS_MAX.message}
                value={values.message}
                onChange={(event) => set("message", event.target.value)}
                aria-describedby="clinic-no-patient-data"
                className="rounded-control border-line-strong bg-white px-4 py-3 text-base text-ink focus-visible:border-teal-500 focus-visible:ring-teal-500 md:text-base lg:text-[0.9375rem]"
              />
            </FormField>
            <p id="clinic-no-patient-data" role="note" className="flex items-start gap-2.5 border-s-2 border-gold ps-4 text-base leading-6 text-ink">
              <ShieldAlert className="mt-0.5 size-4 shrink-0 text-gold-700" aria-hidden />
              {copy.noPatientData}
            </p>
            <FormErrorSummary attempt={attempt} items={invalid.map((name) => ({ id: id(name), label: form.labels[name], message: error(name) ?? "" }))} />
            {failure && <Alert>{form.failures[failure]}</Alert>}
            <Button type="submit" variant="auth" size="lg" disabled={pending} className="group min-h-14 gap-2">
              <SubmitLabel pending={pending} label={form.submit} busy={form.sending} />
            </Button>
            <p className="text-sm leading-6 text-ink-muted">
              {form.privacy}{" "}
              <Link href={ROUTES.privacy} className={LINK_CLASS}>
                {form.privacyLink}
              </Link>
            </p>
          </form>
        </>
      )}

      {signUpHref && (
        <Button asChild variant="outline" size="lg" className="min-h-12 w-full sm:w-auto sm:self-start">
          <a href={signUpHref} target="_blank" rel="noopener noreferrer">
            {copy.signUp}
            <ExternalLink className="ms-2 inline size-4 shrink-0" aria-hidden />
            <span className="sr-only"> {copy.opensNewTab}</span>
          </a>
        </Button>
      )}
    </Card>
  );
}
