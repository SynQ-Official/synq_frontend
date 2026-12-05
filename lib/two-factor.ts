import type { SiteLang } from "@/lib/i18n/config";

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
  fr: {
    title: "Validation en deux étapes", lead: "Saisissez le code à 6 chiffres de votre application d'authentification, ou l'un de vos codes de récupération.",
    code: "Code de vérification", verify: "Vérifier", back: "Retour à la connexion",
    wrong: "Ce code n'est pas valide. Vérifiez-le et réessayez.", expired: "Cette étape a expiré. Connectez-vous à nouveau.",
    tooMany: "Trop de tentatives. Patientez quelques minutes, puis réessayez.", failed: "Une erreur est survenue. Réessayez.",
    settingsBody: "Demander un code de votre application d'authentification à chaque connexion.", on: "Activée", off: "Désactivée", enable: "Activer",
    scan: "Scannez ce code QR avec votre application d'authentification, ou saisissez la clé ci-dessous. Saisissez ensuite le code affiché.", key: "Clé de configuration",
    confirm: "Confirmer", disable: "Désactiver", disableLead: "Pour la désactiver, saisissez un code actuel ou un code de récupération.", cancel: "Annuler",
    codesTitle: "Conservez vos codes de récupération", codesBody: "Chaque code ne fonctionne qu'une fois si vous perdez votre téléphone. Ils ne sont affichés qu'ici.", saved: "Je les ai enregistrés",
    enabled: "La validation en deux étapes est activée.", disabled: "La validation en deux étapes est désactivée.", load: "Impossible de charger ce réglage.", retry: "Réessayer",
  },
} as const;

type ApiFailure = { status?: number; code?: string };

/** The visitor's message for a refused code step; the raw API text (English) is never shown. */
export function twoFactorError(error: unknown, language: SiteLang): { message: string; expired: boolean } {
  const copy = twoFactorCopy[language];
  const { status, code } = (error ?? {}) as ApiFailure;
  // A refused temporary token (or a spent challenge) ends the step; a wrong code does not.
  if (code === "TWO_FACTOR_EXPIRED") return { message: copy.expired, expired: true };
  if (status === 429) return { message: copy.tooMany, expired: false };
  if (status === 401 || status === 400) return { message: copy.wrong, expired: false };
  return { message: copy.failed, expired: false };
}
