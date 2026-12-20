"use client";

import { useLanguage } from "@/contexts/LanguageContext";
import { authApi, cancelAdultConsent, cancelPasswordChange, cancelTwoFactor, hasPendingTwoFactor } from "@/lib/api/auth";
import { TwoFactorStep } from "@/components/auth/TwoFactor";
import { twoFactorError } from "@/lib/two-factor";
import { ApiError, ensureSession } from "@/lib/api/client";
import { useSessionState } from "@/hooks/useSessionState";
import { clearTokens, hasValidSession } from "@/lib/api/tokens";
import { AUTH_CARD, AUTH_TITLE, AuthLoading } from "@/components/auth/AuthLayout";
import { ACCENT_LIGHT } from "@/components/home/typography";
import { PasswordChecklist, passwordMeetsPolicy, passwordTooLong } from "@/components/auth/PasswordChecklist";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { FormField, IconInput } from "@/components/shared/FormField";
import { countryName, defaultCountry, PhoneField, phoneExample, phoneStatus, toE164, type PhoneValue } from "@/components/shared/PhoneField";
import { DURATION, EASE_OUT, fadeUp, stagger } from "@/lib/motion";
import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle, ArrowRight, CalendarDays, Check, Eye, EyeOff, Lock, Mail, ShieldCheck, UserRound } from "lucide-react";
import { birthDateFailure, birthDateStatus, birthYearReady, type BirthDateStatus } from "@/lib/auth/birth-date";
import { countryOptions } from "@/lib/config/countries";
import { accountVerificationCopy } from "@/lib/i18n/accountVerification";
import { toast } from "sonner";
import { LocaleLink as Link } from "@/components/shared/LocaleLink";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState, useSyncExternalStore, useTransition } from "react";
import { ROUTES } from "@/lib/config/routes";
import { CONSENT_VERSION, TERMS_VERSION } from "@/lib/patient/consent";
import { LinkedText } from "@/components/legal/LegalLinks";
import { accountAccessCopy } from "@/lib/i18n/accountAccess";
import { validationMessage } from "@/lib/i18n/validation";
import type { SiteLang } from "@/lib/i18n/config";
import { LEGAL } from "@/config/legal";
import { legalUi } from "@/lib/i18n/legal";
import { prefetchPatientHome } from "@/lib/patient/prefetch";
import { cn } from "@/lib/utils";
import { LogoSpinner } from "@/components/shared/LogoLoader";
import { RoleSelector } from "@/components/auth/RoleSelector";
import { ensureFamilySession, familyCompleteTwoFactor, familySession, familySignIn } from "@/lib/family/session";
import { FAMILY_HOME, FAMILY_REGISTER, parseRole, roleDestination, roleHome, signInHref, type AuthRole } from "@/lib/config/auth-role";
import { authRoleCopy } from "@/lib/i18n/authRole";

type AuthMode = "signin" | "signup";

/**
 * Funnel: sign up + consent → Mira's orientation → dashboard (check-in, journal, library).
 * A new account lands on the orientation; a returning one on its dashboard, whatever page sent them to the form
 * (an orientation link must not pull an existing patient back into the chat). Honour internal redirects only
 * (open-redirect safe): sign-in accepts /dashboard targets, sign-up accepts /dashboard and /orientation.
 */
function safeRedirect(redirect: string | null, mode: AuthMode, role: AuthRole | null) {
  // Sign-in: only the chosen role's own area (a parent is never sent into the patient app, nor the reverse).
  if (mode === "signin") return roleDestination(role ?? "patient", redirect) ?? roleHome(role ?? "patient");
  if (redirect && /^\/(dashboard|orientation)(\/|\?|$)/.test(redirect)) return redirect;
  return ROUTES.orientation;
}

type FormValues = { nickname: string; email: string; password: string; confirmPassword: string };
type FieldName = keyof FormValues | "phone" | "birthDate" | "country" | "consent" | "terms";

/** The API's own bounds: a nickname is 2 to 30 characters (the profile edit applies the same). */
const NICKNAME_MIN = 2;
const NICKNAME_MAX = 30;

/** The form field a 400 names first: class-validator messages start with the property ("nickname must be…"). */
const REJECTABLE = ["nickname", "email", "password", "phone", "birthDate", "country"] as const;

function rejectedField(error: ApiError): (typeof REJECTABLE)[number] | null {
  // The API names the field itself; the English sentence is only the fallback for an older answer.
  for (const { field } of error.fieldErrors) {
    const known = REJECTABLE.find((name) => name === field);
    if (known) return known;
  }
  const raw = (error.payload as { message?: unknown } | undefined)?.message;
  for (const message of Array.isArray(raw) ? raw : [raw]) {
    if (typeof message !== "string") continue;
    const field = message.trim().split(/\s/)[0];
    if (field === "nickname" || field === "email" || field === "password" || field === "phone" || field === "birthDate" || field === "country") return field;
  }
  return null;
}

/** The API's own reason for a refused phone (wrong country prefix, no such number...), else the generic phone message. */
function phoneRefusal(error: ApiError, language: SiteLang, fallback: string): string {
  const code = error.fieldCode("phone");
  return code ? validationMessage(code, language) : fallback;
}

/** Which control to focus when a field fails validation. */
const FIELD_IDS: Record<FieldName, string> = {
  nickname: "auth-nickname",
  email: "auth-email",
  phone: "auth-phone",
  birthDate: "auth-birth-date",
  country: "auth-country",
  password: "auth-password",
  confirmPassword: "auth-confirm-password",
  consent: "auth-consent",
  terms: "auth-terms",
};

const LINK_CLASS =
  "rounded-md  text-teal-700 underline-offset-4 transition-colors duration-200 hover:text-teal-800 hover:underline";

/** Native select, styled like the text inputs next to it (same height, border, focus ring and invalid state). */
const SELECT_CLASS =
  "h-12 w-full min-w-0 rounded-control border border-line-strong bg-white ps-4 pe-10 text-base text-ink lg:text-[0.9375rem] shadow-xs outline-none transition-[border-color,box-shadow] duration-200 hover:border-teal-300 focus:border-teal-500 focus:shadow-focus aria-[invalid=true]:border-rose";

function VisibilityToggle({ show, toggle, label }: { show: boolean; toggle: () => void; label: string }) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      aria-label={label}
      aria-pressed={show}
      onClick={toggle}
      className="size-11 min-h-11 rounded-full text-ink-muted hover:bg-teal-50 hover:text-teal-700"
    >
      {show ? <EyeOff className="h-4 w-4" aria-hidden /> : <Eye className="h-4 w-4" aria-hidden />}
    </Button>
  );
}

const subscribeNothing = () => () => {};

/**
 * `sessionHinted`: the server saw a session hint cookie, so a signed-in visitor is likely and the form waits for the check.
 * Without a hint the form renders at once and only its submit button waits for the check.
 */
export function AuthScreen({ mode, sessionHinted = true }: { mode: AuthMode; sessionHinted?: boolean }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const { dictionary, direction, language, siteLanguage } = useLanguage();
  const auth = dictionary.auth;
  const signupCopy = accountVerificationCopy[siteLanguage].signup;
  const isSignUp = mode === "signup";
  // Birth date and country are sign-up only: the API refuses anyone under 18 and needs an ISO country code.
  const [birthDate, setBirthDate] = useState("");
  const [country, setCountry] = useState("");
  // Browser-only values (today's date, the country list) wait for mount so server HTML and first hydration match.
  const mounted = useSyncExternalStore(subscribeNothing, () => true, () => false);
  // UTC calendar day, the same day the server counts age on.
  const today = mounted ? new Date().toISOString().slice(0, 10) : "";
  const birthState = birthDateStatus(birthDate, today);
  const countries = useMemo(() => (mounted ? countryOptions(siteLanguage) : []), [mounted, siteLanguage]);
  // Sign-up is the patient's; sign-in serves two independent accounts and needs the visitor's explicit choice (`?role=`).
  const role: AuthRole | null = isSignUp ? "patient" : parseRole(searchParams.get("role"));
  const isParent = role === "parent";
  // Each account type has its own session: only the chosen one is consulted, the other is never read as proof.
  const patientIn = useSessionState();
  const parentIn = useSyncExternalStore(familySession.subscribe, familySession.state, () => null);
  useEffect(() => {
    if (isParent) void ensureFamilySession();
  }, [isParent]);
  // Already signed in as the chosen account type with a live session: skip the form and go straight to its space.
  const signedIn = role === null ? false : isParent ? parentIn : patientIn;
  // After an in-page account switch the card stays put while that session is checked: no full-screen loader.
  const [switched, setSwitched] = useState(false);

  // The access token lives in memory only, so `signedIn` is already the API's own answer (login or refresh accepted):
  // no extra `/me` round trip before skipping the form. A session the API later rejects falls back to the sign-in gate.
  useEffect(() => {
    if (!signedIn) return;
    const target = safeRedirect(searchParams.get("redirect"), mode, role);
    if (target.startsWith("/dashboard")) prefetchPatientHome();
    router.replace(target);
  }, [signedIn, router, searchParams, mode, role]);

  // Both ends of the funnel are one tap away: fetch their code while the visitor types.
  useEffect(() => {
    if (isParent) return void router.prefetch(FAMILY_HOME);
    router.prefetch("/dashboard");
    router.prefetch(ROUTES.orientation);
  }, [router, isParent]);

  const [values, setValues] = useState<FormValues>({ nickname: "", email: "", password: "", confirmPassword: "" });
  const [phone, setPhone] = useState<PhoneValue>(() => ({ country: defaultCountry(), national: "" }));
  const [error, setError] = useState("");
  const [errorField, setErrorField] = useState<FieldName | null>(null);
  const [showPwd, setShowPwd] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  // The password was accepted and a code is owed (also reached from the adult-consent screen).
  const [twoFactor, setTwoFactor] = useState(() => hasPendingTwoFactor());
  // UI preference only — session persistence is unchanged until the backend exposes it.
  const [remember, setRemember] = useState(true);
  // Explicit, never pre-ticked: no consent, no account, so no Mira.
  const [consent, setConsent] = useState(false);
  // Separate from the health-data consent above: acceptance of the Terms and the Privacy Policy, also never pre-ticked.
  const [agreed, setAgreed] = useState(false);

  // Fields the visitor has already left: only those show live feedback, so nothing shouts while they are still typing.
  const [touched, setTouched] = useState<Partial<Record<FieldName, boolean>>>({});
  const touch = (field: FieldName) => setTouched((p) => (p[field] ? p : { ...p, [field]: true }));

  const set = (f: FieldName) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setValues(p => ({ ...p, [f]: e.target.value }));
    if (errorField === f) { setError(""); setErrorField(null); }
  };
  const fail = (field: FieldName, message: string) => {
    setErrorField(field);
    setError(message);
    touch(field);
    toast.error(isSignUp ? auth.toastSignUp : auth.toastForm, { description: message });
    // Bring the visitor to the problem: focus lands on the field that needs attention.
    requestAnimationFrame(() => document.getElementById(FIELD_IDS[field])?.focus());
  };

  /**
   * Server failures in the visitor's language: the raw API text is English, so it is never shown as is. A 400 that
   * names a field (DTO validation) is reported on that field.
   */
  const apiFailure = (err: unknown): { message: string; field?: FieldName } => {
    if (err instanceof ApiError) {
      if (err.status === 0) return { message: auth.errors.network };
      // The API's own birth-date refusals land on the birth date field, whatever the status they travel with.
      const birthFailure = birthDateFailure(err.code);
      if (birthFailure) return { message: birthFailure === "minor" ? signupCopy.under18 : signupCopy.birthDateInvalid, field: "birthDate" };
      if (err.status === 400) {
        const field = rejectedField(err);
        const onField = {
          nickname: auth.errors.nicknameLength,
          email: auth.errors.email,
          phone: phoneRefusal(err, siteLanguage, auth.errors.phone),
          birthDate: signupCopy.birthDateInvalid,
          country: signupCopy.countryInvalid,
          password: isSignUp ? auth.errors.passwordRules : auth.errors.invalidCredentials,
        };
        return field ? { message: onField[field], field } : { message: auth.errors.validation };
      }
      if (err.status === 401) {
        // A clinician-created account whose temporary password ran out: its own message, not "wrong password".
        if (err.code === "TEMPORARY_PASSWORD_EXPIRED") return { message: accountAccessCopy[siteLanguage].signIn.temporaryPasswordExpired };
        return { message: isSignUp ? auth.errors.generic : auth.errors.invalidCredentials };
      }
      if (err.status === 403) return { message: auth.errors.forbidden };
      if (err.status === 409) return { message: isSignUp ? auth.errors.emailTaken : auth.errors.generic };
      if (err.status === 429) return { message: auth.errors.tooManyRequests };
      if (err.status === 502 || err.status === 503 || err.status === 504) return { message: auth.errors.unavailable };
      return { message: auth.errors.generic };
    }
    if (err instanceof Error && err.message === "This account cannot sign in here.") return { message: auth.errors.cannotSignInHere };
    return { message: auth.errors.generic };
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault(); setError(""); setErrorField(null);
    if (!role) return;
    const nickname = values.nickname.trim();
    if (isSignUp && !nickname) return fail("nickname", auth.errors.nickname);
    if (isSignUp && (nickname.length < NICKNAME_MIN || nickname.length > NICKNAME_MAX)) return fail("nickname", auth.errors.nicknameLength);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) return fail("email", auth.errors.email);
    const e164 = isSignUp ? toE164(phone) : null;
    if (isSignUp && !e164) return fail("phone", phoneMessage(phoneStatus(phone)) ?? auth.errors.phone);
    if (isSignUp && birthState !== "adult") return fail("birthDate", birthDateMessage(birthState));
    if (isSignUp && !country) return fail("country", signupCopy.countryRequired);
    // Sign-in only needs a password: the policy applies to new passwords, never to an existing account.
    if (!isSignUp && !values.password) return fail("password", auth.errors.passwordRequired);
    if (isSignUp && !passwordMeetsPolicy(values.password)) return fail("password", auth.errors.passwordRules);
    if (isSignUp && passwordTooLong(values.password)) return fail("password", auth.errors.passwordTooLong);
    if (isSignUp && values.password !== values.confirmPassword) return fail("confirmPassword", auth.errors.confirmPassword);
    if (isSignUp && !consent) return fail("consent", auth.errors.consent);
    if (isSignUp && !agreed) return fail("terms", legalUi[siteLanguage].agreeError);

    startTransition(() => {
      (async () => {
        const email = values.email.trim();
        try {
          const target = safeRedirect(searchParams.get("redirect"), mode, role);
          // Let a session check still in flight finish first, so its late answer cannot wipe this sign-in.
          // Already signed in: the redirect effect takes over.
          if (await (isParent ? ensureFamilySession() : ensureSession())) return;
          if (isParent) {
            // The parent's own auth system only: never touches (nor falls back to) the patient session.
            if ((await familySignIn(email, values.password)) === "two_factor_required") {
              setTwoFactor(true);
              return;
            }
            router.push(target);
            return;
          }
          // No leftover session (or half-finished password change) can ride along: only the answer to THIS request opens the space.
          clearTokens();
          cancelPasswordChange();
          cancelAdultConsent();
          cancelTwoFactor();
          if (isSignUp) {
            await authApi.register({ nickname, email, phone: e164 ?? undefined, password: values.password, lang: language, consentVersion: CONSENT_VERSION, termsVersion: TERMS_VERSION, birthDate, country });
          } else {
            const outcome = await authApi.login(email, values.password);
            if (outcome === "password_change_required") {
              // A clinician created this account: the temporary password opens only the password change, not the app.
              // No session exists yet, so there is nothing to wait for or prefetch.
              router.push(ROUTES.changePassword);
              return;
            }
            if (outcome === "two_factor_required") {
              setTwoFactor(true);
              return;
            }
            if (outcome === "adult_consent_required") {
              // An adult account confirms itself first (family access ends there). No session exists yet.
              router.push(ROUTES.adultConsent);
              return;
            }
          }
          // Navigate only once the session is really established.
          if (!hasValidSession()) throw new Error("session-not-established");
          router.prefetch(target);
          // The first screens' data loads in parallel with the navigation itself.
          if (target.startsWith("/dashboard")) prefetchPatientHome();
          router.push(target);
        } catch (err) {
          if (!isParent) clearTokens(); // a failed parent sign-in must not end a patient session
          const { message, field } = apiFailure(err);
          if (field) return fail(field, message);
          setError(message);
          toast.error(isSignUp ? auth.toastSignUp : auth.toastSignIn, { description: message });
        }
      })();
    });
  };

  const phoneState = phoneStatus(phone);
  const phoneCountry = countryName(phone.country, siteLanguage);
  const birthDateMessage = (state: BirthDateStatus) =>
    state === "minor" ? signupCopy.under18 : state === "empty" ? signupCopy.birthDateRequired : signupCopy.birthDateInvalid;
  const phoneMessage = (state: ReturnType<typeof phoneStatus>) =>
    state === "tooShort" ? auth.errors.phoneTooShort : state === "tooLong" ? auth.errors.phoneTooLong : state === "invalid" ? auth.errors.phone : null;
  const passwordsMatch = values.confirmPassword.length > 0 && values.password === values.confirmPassword;

  // A submit error wins; otherwise the live verdict, once the visitor has left the field (sign-up only).
  const fieldError = (field: FieldName) => {
    if (errorField === field) return error;
    if (!isSignUp) return null;
    // A minor is told at once (before submitting); other birth date problems once the field has been left.
    if (field === "birthDate") {
      if (birthState === "minor" && birthYearReady(birthDate)) return signupCopy.under18;
      if (!touched.birthDate || birthState === "adult") return null;
      return birthState === "empty" ? signupCopy.birthDateRequired : signupCopy.birthDateInvalid;
    }
    if (field === "country") return touched.country && !country ? signupCopy.countryRequired : null;
    if (field === "phone" && touched.phone) return phoneState === "empty" ? auth.errors.phone : phoneMessage(phoneState);
    if (field === "confirmPassword" && values.confirmPassword.length > 0 && !passwordsMatch && (touched.confirmPassword || values.confirmPassword.length >= values.password.length)) {
      return auth.errors.confirmPassword;
    }
    return null;
  };
  const formError = error && !errorField ? error : "";
  // The switch keeps the visitor's destination and the reason they were sent here.
  const carried = new URLSearchParams();
  for (const key of ["from", "redirect"] as const) {
    const value = searchParams.get(key);
    if (value) carried.set(key, value);
  }
  if (isSignUp) carried.set("role", "patient");
  const switchHref = `${isSignUp ? ROUTES.signIn : ROUTES.signUp}${carried.size ? `?${carried}` : ""}`;
  const roleCopy = authRoleCopy[siteLanguage];
  // Switching account type keeps only a destination that is valid for the new type, and never a typed password.
  const chooseRole = (next: AuthRole) => {
    setSwitched(true);
    setValues((p) => ({ ...p, password: "" }));
    setError(""); setErrorField(null);
    router.replace(signInHref(next, searchParams.get("redirect")), { scroll: false });
  };
  const from = searchParams.get("from");
  const notice = from === "orientation" || from === "lumina" ? auth.notice[from] : null;
  const switchPrompt = isSignUp ? auth.switchToSignIn : auth.subtitleSignIn;
  const switchLink = isSignUp ? auth.switchSignInLink : auth.subtitleSignInLink;

  // Session check still running (no answer yet) and not an in-page switch.
  const checking = signedIn === null && !switched;
  if (signedIn || (checking && sessionHinted)) return <AuthLoading />;

  const leaveTwoFactor = (message = "") => {
    cancelTwoFactor();
    setTwoFactor(false);
    setValues((p) => ({ ...p, password: "" }));
    setError(message);
  };
  const verifyCode = async (code: string) => {
    const target = safeRedirect(searchParams.get("redirect"), mode, role);
    try {
      if (isParent) await familyCompleteTwoFactor(code);
      else if ((await authApi.completeTwoFactor(code)) === "adult_consent_required") {
        router.push(ROUTES.adultConsent);
        return;
      }
    } catch (failure) {
      const { message, expired } = twoFactorError(failure, siteLanguage);
      if (!expired) throw failure;
      leaveTwoFactor(message);
      return;
    }
    router.push(target);
  };
  if (twoFactor) {
    return (
      <section dir={direction} className={AUTH_CARD}>
        <TwoFactorStep onVerify={verifyCode} onBack={() => leaveTwoFactor()} />
      </section>
    );
  }

  return (
    <motion.section
      dir={direction}
      aria-labelledby="auth-title"
      initial={sessionHinted ? { opacity: 0, y: 16 } : false}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: DURATION.slow, ease: EASE_OUT, delay: 0.1 }}
      className={AUTH_CARD}
    >
      {/* ── HEADING ──────────────────────────────────────────────────── */}
      <header>
        <h1 id="auth-title" aria-describedby="auth-badge" className={cn(AUTH_TITLE, "text-balance")}>
          {isSignUp ? auth.titleSignUpA : auth.titleSignInA}{" "}
          <span className={ACCENT_LIGHT}>{isSignUp ? auth.titleSignUpB : auth.titleSignInB}</span>
        </h1>
        <span id="auth-badge" className="sr-only">{auth.badge}</span>
        <p className="mt-4 text-pretty text-[1rem] leading-7 text-ink-soft">
          {isSignUp ? auth.subtitleSignUp : role === null ? roleCopy.choose : isParent ? roleCopy.parentSubtitle : auth.subtitleWelcome}
        </p>
        {!isSignUp && <RoleSelector role={role} onChange={chooseRole} language={siteLanguage} />}
      </header>

      {notice && (
        <p role="note" className="mt-6 flex items-start gap-2.5 rounded-xl border border-teal-100 bg-teal-50 px-3.5 py-3 text-[0.875rem] leading-6 text-teal-900">
          <ShieldCheck className="mt-0.5 size-4 shrink-0 text-teal-700" aria-hidden />
          {notice}
        </p>
      )}

      {/* ── SERVER ERROR ─────────────────────────────────────────────── */}
      <AnimatePresence initial={false}>
        {formError && (
          <motion.div
            role="alert"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25, ease: EASE_OUT }}
            className="overflow-hidden"
          >
            <div className="mt-6 flex items-start gap-2.5 rounded-xl border border-rose-100 bg-rose-50 px-3.5 py-3">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-700" aria-hidden />
              <p className="text-[0.8125rem] leading-5 text-rose-700">{formError}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── ALTERNATIVE FIRST (sign-in): one tap in, then the email form ──────── */}
      {/* {!isSignUp && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: DURATION.base, ease: EASE_OUT, delay: 0.2 }}
          className="mt-7"
        >
          <Button type="button" variant="outline" size="lg" className="w-full gap-3 hover:text-ink">
            <Icon icon="logos:google-icon" aria-hidden="true" />
            {auth.gmailButton}
          </Button>
          <div className="mt-5 flex items-center gap-3">
            <Separator className="flex-1 bg-line" />
            <span className="shrink-0 text-[0.8125rem] font-medium text-ink-soft">{auth.or}</span>
            <Separator className="flex-1 bg-line" />
          </div>
        </motion.div>
      )} */}

      {/* ── PRIMARY: CREDENTIALS ─────────────────────────────────────── */}
      {role && <motion.form
        key={`${mode}-${role}`}
        // POST: a submit before hydration can never put the password in the URL.
        method="post"
        noValidate
        onSubmit={handleSubmit}
        variants={stagger(0.05, 0.15)}
        initial={sessionHinted ? "hidden" : false}
        animate="show"
        className={cn("flex flex-col gap-5", isSignUp ? "mt-7" : "mt-6")}
        aria-busy={isPending}
      >
        <motion.fieldset disabled={checking} className="contents">
        {isSignUp && (
          <motion.div variants={fadeUp(0, 8)}>
            <FormField id="auth-nickname" label={auth.nickname} error={fieldError("nickname")}>
              <IconInput
                id="auth-nickname"
                icon={UserRound}
                type="text"
                value={values.nickname}
                onChange={set("nickname")}
                placeholder={auth.nicknamePlaceholder}
                autoComplete="nickname"
                minLength={NICKNAME_MIN}
                maxLength={NICKNAME_MAX}
                invalid={errorField === "nickname"}
              />
            </FormField>
          </motion.div>
        )}

        <motion.div variants={fadeUp(0, 8)}>
          <FormField id="auth-email" label={auth.email} error={fieldError("email")}>
            <IconInput
              id="auth-email"
              icon={Mail}
              type="email"
              inputMode="email"
              dir="ltr"
              value={values.email}
              onChange={set("email")}
              placeholder={auth.emailPlaceholder}
              autoComplete="email"
              invalid={errorField === "email"}
            />
          </FormField>
        </motion.div>

        {isSignUp && (
          <motion.div variants={fadeUp(0, 8)}>
            <FormField
              id="auth-phone"
              label={auth.phone}
              error={fieldError("phone")}
              hint={phoneState !== "valid" && phoneExample(phone.country) ? auth.phoneExample.replace("{example}", phoneExample(phone.country)) : undefined}
            >
              <PhoneField
                id="auth-phone"
                value={phone}
                onChange={(next) => { setPhone(next); if (errorField === "phone") { setError(""); setErrorField(null); } }}
                onBlur={() => touch("phone")}
                language={siteLanguage}
                placeholder={auth.phonePlaceholder}
                invalid={!!fieldError("phone")}
                valid={phoneState === "valid"}
                countryLabel={auth.countryCode}
                searchPlaceholder={auth.countrySearch}
                noResults={auth.countryNoResults}
              />
            </FormField>
            <AnimatePresence initial={false}>
              {phoneState === "valid" && (
                <motion.p
                  role="status"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.2, ease: EASE_OUT }}
                  className="mt-1.5 flex items-center gap-1.5 overflow-hidden text-[0.8125rem] leading-5 text-teal-700"
                >
                  <Check className="size-3.5 shrink-0" strokeWidth={2.5} aria-hidden />
                  {auth.phoneValid.replace("{country}", phoneCountry)}
                </motion.p>
              )}
            </AnimatePresence>
          </motion.div>
        )}

        {isSignUp && (
          <motion.div variants={fadeUp(0, 8)}>
            <FormField id="auth-birth-date" label={signupCopy.birthDate} error={fieldError("birthDate")} hint={signupCopy.birthDateHint}>
              <IconInput
                id="auth-birth-date"
                icon={CalendarDays}
                type="date"
                dir="ltr"
                max={today || undefined}
                value={birthDate}
                onChange={(e) => {
                  setBirthDate(e.target.value);
                  if (errorField === "birthDate") { setError(""); setErrorField(null); }
                }}
                onBlur={() => touch("birthDate")}
                autoComplete="bday"
                invalid={!!fieldError("birthDate")}
                // IconInput adds the error id itself while the field is invalid.
                aria-describedby="auth-birth-date-hint"
              />
            </FormField>
            {fieldError("birthDate") === signupCopy.under18 && (
              <p className="mt-1.5 text-[0.8125rem] leading-5 text-ink-soft">
                {signupCopy.under18Guide}{" "}
                <Link href={ROUTES.familyRegister} className={LINK_CLASS}>{signupCopy.under18Link}</Link>
              </p>
            )}
          </motion.div>
        )}

        {isSignUp && (
          <motion.div variants={fadeUp(0, 8)}>
            <FormField id="auth-country" label={signupCopy.country} error={fieldError("country")}>
              <select
                id="auth-country"
                name="country"
                value={country}
                onChange={(e) => {
                  setCountry(e.target.value);
                  if (errorField === "country") { setError(""); setErrorField(null); }
                }}
                onBlur={() => touch("country")}
                autoComplete="country"
                aria-invalid={!!fieldError("country") || undefined}
                aria-describedby={fieldError("country") ? "auth-country-error" : undefined}
                className={SELECT_CLASS}
              >
                <option value="">{signupCopy.countryChoose}</option>
                {countries.map((option) => (
                  <option key={option.code} value={option.code}>{option.name}</option>
                ))}
              </select>
            </FormField>
          </motion.div>
        )}

        <motion.div variants={fadeUp(0, 8)}>
          <FormField id="auth-password" label={auth.password} error={fieldError("password")}>
            <IconInput
              id="auth-password"
              icon={Lock}
              type={showPwd ? "text" : "password"}
              value={values.password}
              onChange={set("password")}
              placeholder={auth.passwordPlaceholder}
              autoComplete={isSignUp ? "new-password" : "current-password"}
              invalid={errorField === "password"}
              aria-describedby={isSignUp ? "auth-password-rules" : undefined}
              onBlur={() => touch("password")}
              trailing={<VisibilityToggle show={showPwd} toggle={() => setShowPwd((p) => !p)} label={showPwd ? auth.hidePassword : auth.showPassword} />}
            />
          </FormField>
          {isSignUp && (
            <PasswordChecklist id="auth-password-rules" value={values.password} copy={auth.passwordRules} />
          )}
        </motion.div>

        {isSignUp && (
          <motion.div variants={fadeUp(0, 8)}>
            <FormField id="auth-confirm-password" label={auth.confirmPassword} error={fieldError("confirmPassword")}>
              <IconInput
                id="auth-confirm-password"
                icon={Lock}
                type={showConfirm ? "text" : "password"}
                value={values.confirmPassword}
                onChange={set("confirmPassword")}
                placeholder={auth.confirmPasswordPlaceholder}
                autoComplete="new-password"
                invalid={!!fieldError("confirmPassword")}
                onBlur={() => touch("confirmPassword")}
                className={passwordsMatch ? "border-teal-400" : undefined}
                trailing={<VisibilityToggle show={showConfirm} toggle={() => setShowConfirm((p) => !p)} label={showConfirm ? auth.hideConfirm : auth.showConfirm} />}
              />
            </FormField>
            <AnimatePresence initial={false}>
              {passwordsMatch && (
                <motion.p
                  role="status"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.2, ease: EASE_OUT }}
                  className="mt-1.5 flex items-center gap-1.5 overflow-hidden text-[0.8125rem] leading-5 text-teal-700"
                >
                  <Check className="size-3.5 shrink-0" strokeWidth={2.5} aria-hidden />
                  {auth.passwordsMatch}
                </motion.p>
              )}
            </AnimatePresence>
          </motion.div>
        )}

        {isSignUp && (
          <motion.div variants={fadeUp(0, 8)}>
            <label htmlFor="auth-consent" className="flex cursor-pointer select-none items-start gap-3 text-[0.9375rem] leading-6 text-ink-soft">
              <Checkbox
                id="auth-consent"
                name="consent"
                checked={consent}
                aria-invalid={errorField === "consent"}
                aria-describedby={errorField === "consent" ? "auth-consent-error" : undefined}
                onCheckedChange={(state) => {
                  setConsent(state === true);
                  if (errorField === "consent") { setError(""); setErrorField(null); }
                }}
                className="mt-1 h-[1.125rem] w-[1.125rem] shrink-0 rounded-[0.3125rem] border-line-strong bg-white shadow-none transition-colors duration-200 hover:border-teal-400 focus-visible:ring-2 focus-visible:ring-teal-500 focus-visible:ring-offset-2 data-[state=checked]:border-primary [&_svg]:h-3 [&_svg]:w-3"
              />
              <span>{auth.consent.label}</span>
            </label>
            {errorField === "consent" && (
              <p id="auth-consent-error" role="alert" className="mt-2 text-[0.8125rem] leading-5 text-rose-700">{error}</p>
            )}
          </motion.div>
        )}

        {isSignUp && (
          <motion.div variants={fadeUp(0, 8)}>
            <div className="flex items-start gap-3 text-[0.9375rem] leading-6 text-ink-soft">
              <Checkbox
                id="auth-terms"
                name="terms"
                checked={agreed}
                aria-labelledby="auth-terms-label"
                aria-invalid={errorField === "terms"}
                aria-describedby={errorField === "terms" ? "auth-terms-error" : undefined}
                onCheckedChange={(state) => {
                  setAgreed(state === true);
                  if (errorField === "terms") { setError(""); setErrorField(null); }
                }}
                className="mt-1 h-[1.125rem] w-[1.125rem] shrink-0 rounded-[0.3125rem] border-line-strong bg-white shadow-none transition-colors duration-200 hover:border-teal-400 focus-visible:ring-2 focus-visible:ring-teal-500 focus-visible:ring-offset-2 data-[state=checked]:border-primary [&_svg]:h-3 [&_svg]:w-3"
              />
              {/* Not a <label>: a click on the two links must open the pages, not toggle the box. */}
              <p id="auth-terms-label">
                <LinkedText
                  template={legalUi[siteLanguage].agree + (LEGAL.version ? legalUi[siteLanguage].agreeVersion.replace("{version}", LEGAL.version) : "")}
                  links={{
                    terms: <Link href={ROUTES.terms} target="_blank" className={LINK_CLASS}>{legalUi[siteLanguage].terms}</Link>,
                    privacy: <Link href={ROUTES.privacy} target="_blank" className={LINK_CLASS}>{legalUi[siteLanguage].privacyPolicy}</Link>,
                  }}
                />
              </p>
            </div>
            {errorField === "terms" && (
              <p id="auth-terms-error" role="alert" className="mt-2 text-[0.8125rem] leading-5 text-rose-700">{error}</p>
            )}
          </motion.div>
        )}

        {!isSignUp && (
          <motion.div variants={fadeUp(0, 8)} className="-my-1.5 flex flex-wrap items-center justify-between gap-x-4">
            <label htmlFor="auth-remember" className="inline-flex min-h-11 cursor-pointer select-none items-center gap-2.5 text-[0.9375rem] text-ink-soft">
              <Checkbox
                id="auth-remember"
                name="remember"
                checked={remember}
                onCheckedChange={(state) => setRemember(state === true)}
                className="h-[1.125rem] w-[1.125rem] rounded-[0.3125rem] border-line-strong bg-white shadow-none transition-colors duration-200 hover:border-teal-400 focus-visible:ring-2 focus-visible:ring-teal-500 focus-visible:ring-offset-2 data-[state=checked]:border-primary [&_svg]:h-3 [&_svg]:w-3"
              />
              {auth.rememberMe}
            </label>
            {/* Each account type resets its password on its own pages: the parent's link opens the parent reset flow. */}
            <Link href={isParent ? ROUTES.familyForgotPassword : ROUTES.forgotPassword} className={`${LINK_CLASS} inline-flex min-h-11 items-center text-[0.9375rem] font-medium`}>
              {auth.forgotPassword}
            </Link>
          </motion.div>
        )}

        <motion.div variants={fadeUp(0, 8)} className="pt-1">
          <Button
            type="submit"
            variant="auth"
            size="lg"
            disabled={isPending || checking}
            aria-busy={isPending}
            className="group min-h-14"
          >
            {isPending ? (
              <>
                <LogoSpinner size={18} />
                <span>{auth.processing}</span>
              </>
            ) : (
              <>
                <span>{isSignUp ? auth.signUpButton : auth.signInButton}</span>
                <ArrowRight
                  className="transition-transform duration-300 ease-out-soft group-hover:translate-x-0.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5"
                  aria-hidden
                />
              </>
            )}
          </Button>
         
        </motion.div>
        </motion.fieldset>
      </motion.form>}

      {/* ── SWITCH + LEGAL ───────────────────────────────────────────── */}
      <footer className="mt-8 border-t border-line-strong pt-6">
        {role !== null && (
          <p className="text-[0.9375rem] text-ink-soft">
            {isParent ? roleCopy.parentNoAccount : switchPrompt}{" "}
            <Link href={isParent ? FAMILY_REGISTER : switchHref} className={LINK_CLASS}>
              {isParent ? roleCopy.parentRegister : switchLink}
            </Link>
          </p>
        )}
        {isSignUp && (
          <p className="mt-3 text-[0.9375rem] text-ink-soft">
            {roleCopy.signUpParentPrompt}{" "}
            <Link href={FAMILY_REGISTER} className={LINK_CLASS}>{roleCopy.signUpParentLink}</Link>
          </p>
        )}
        <p className="mt-3 max-w-[52ch] text-[0.875rem] leading-6 text-ink-soft">{auth.legal}</p>
      </footer>
    </motion.section>
  );
}
