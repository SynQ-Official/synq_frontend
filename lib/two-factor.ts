/** Copy and helpers for the two-factor screens of both account types (EN / AR). */
export const TWO_FACTOR_CODE = /^(\d{6}|[A-Za-z2-9]{4}-[A-Za-z2-9]{4})$/;

export const twoFactorCopy = {
  en: {
    title: "Two-step verification", lead: "Enter the 6-digit code from your authenticator app, or one of your recovery codes.",
    code: "Verification code", verify: "Verify", back: "Back to sign in",
    wrong: "That code is not valid. Check it and try again.", expired: "This step expired. Sign in again.",
    tooMany: "Too many attempts. Wait a few minutes and try again.", failed: "Something went wrong. Please try again.",
    settingsBody: "Ask for a code from your authenticator app when you sign in.", on: "On", off: "Off", enable: "Turn on",
    scan: "Scan this QR code with your authenticator app, or type the key below. Then enter the code it shows.", key: "Setup key",
    confirm: "Confirm", disable: "Turn off", disableLead: "To turn it off, enter a current code or a recovery code.", cancel: "Cancel",
    codesTitle: "Save your recovery codes", codesBody: "Each code works once if you lose your phone. They are shown only now.", saved: "I have saved them",
    enabled: "Two-step verification is on.", disabled: "Two-step verification is off.", load: "Could not load this setting.", retry: "Retry",
  },
  ar: {
    title: "التحقق بخطوتين", lead: "أدخل الرمز المكوّن من 6 أرقام من تطبيق المصادقة، أو أحد رموز الاسترداد.",
    code: "رمز التحقق", verify: "تحقّق", back: "العودة إلى تسجيل الدخول",
    wrong: "الرمز غير صحيح. تأكد منه وحاول مرة أخرى.", expired: "انتهت صلاحية هذه الخطوة. سجّل الدخول من جديد.",
    tooMany: "محاولات كثيرة. انتظر بضع دقائق ثم حاول مرة أخرى.", failed: "حدث خطأ. حاول مرة أخرى.",
    settingsBody: "طلب رمز من تطبيق المصادقة عند تسجيل الدخول.", on: "مفعّل", off: "غير مفعّل", enable: "تفعيل",
    scan: "امسح رمز QR بتطبيق المصادقة، أو اكتب المفتاح أدناه، ثم أدخل الرمز الظاهر.", key: "مفتاح الإعداد",
    confirm: "تأكيد", disable: "إيقاف", disableLead: "لإيقافه، أدخل رمزًا حاليًا أو رمز استرداد.", cancel: "إلغاء",
    codesTitle: "احفظ رموز الاسترداد", codesBody: "يعمل كل رمز مرة واحدة إذا فقدت هاتفك. تظهر الآن فقط.", saved: "لقد حفظتها",
    enabled: "تم تفعيل التحقق بخطوتين.", disabled: "تم إيقاف التحقق بخطوتين.", load: "تعذّر تحميل هذا الإعداد.", retry: "إعادة المحاولة",
  },
} as const;

type ApiFailure = { status?: number; code?: string };

/** The visitor's message for a refused code step; the raw API text (English) is never shown. */
export function twoFactorError(error: unknown, language: "en" | "ar"): { message: string; expired: boolean } {
  const copy = twoFactorCopy[language];
  const { status, code } = (error ?? {}) as ApiFailure;
  // A refused temporary token (or a spent challenge) ends the step; a wrong code does not.
  if (code === "TWO_FACTOR_EXPIRED") return { message: copy.expired, expired: true };
  if (status === 429) return { message: copy.tooMany, expired: false };
  if (status === 401 || status === 400) return { message: copy.wrong, expired: false };
  return { message: copy.failed, expired: false };
}
