import type { SiteLang } from "@/lib/i18n/config";
import type { FailureKind, FormFailure } from "@/lib/forms/outcome";

/**
 * The words around a failed save, shared by every form (a field's own reason is in lib/i18n/validation.ts).
 * Every Arabic and French string is for review by a native speaker.
 */
export type FormsCopy = {
  summary: { one: string; many: string; goTo: string };
  failure: Record<FailureKind, { title: string; body: string }>;
  retry: string;
  dismiss: string;
  saving: string;
};

export const formsCopy: Record<SiteLang, FormsCopy> = {
  en: {
    summary: { one: "Fix 1 field to continue", many: "Fix {count} fields to continue", goTo: "Go to" },
    failure: {
      rejected: { title: "Nothing was saved", body: "Some values were not accepted. Correct the marked fields and try again." },
      conflict: { title: "This can't be saved as it is", body: "What you entered clashes with something that already exists. Change it and try again." },
      session: { title: "Your session has ended", body: "Sign in again, then retry. Nothing was saved." },
      forbidden: { title: "You can't do this", body: "Your account is not allowed to make this change." },
      rate: { title: "Too many attempts", body: "Wait a moment, then try again. Nothing was saved." },
      unknown: { title: "We couldn't confirm the result", body: "The request may or may not have been saved. Check before trying again, so nothing is saved twice." },
      server: { title: "Something went wrong on our side", body: "Nothing was confirmed. Try again in a moment." },
    },
    retry: "Try again",
    dismiss: "Dismiss",
    saving: "Saving…",
  },
  ar: {
    summary: { one: "صحّح حقلًا واحدًا للمتابعة", many: "صحّح {count} حقول للمتابعة", goTo: "انتقل إلى" },
    failure: {
      rejected: { title: "لم يتم حفظ أي شيء", body: "لم تُقبل بعض القيم. صحّح الحقول المحددة وحاول مرة أخرى." },
      conflict: { title: "لا يمكن حفظ هذا كما هو", body: "ما أدخلته يتعارض مع شيء موجود بالفعل. غيّره وحاول مرة أخرى." },
      session: { title: "انتهت جلستك", body: "سجّل الدخول مرة أخرى ثم أعد المحاولة. لم يتم حفظ أي شيء." },
      forbidden: { title: "لا يمكنك القيام بذلك", body: "حسابك غير مسموح له بإجراء هذا التغيير." },
      rate: { title: "محاولات كثيرة", body: "انتظر قليلًا ثم حاول مرة أخرى. لم يتم حفظ أي شيء." },
      unknown: { title: "تعذّر تأكيد النتيجة", body: "قد يكون الطلب قد حُفظ وقد لا يكون. تحقق قبل المحاولة مرة أخرى حتى لا يُحفظ مرتين." },
      server: { title: "حدث خطأ من جانبنا", body: "لم يتم تأكيد أي شيء. حاول مرة أخرى بعد قليل." },
    },
    retry: "حاول مرة أخرى",
    dismiss: "إغلاق",
    saving: "جارٍ الحفظ…",
  },
  fr: {
    summary: { one: "Corrigez 1 champ pour continuer", many: "Corrigez {count} champs pour continuer", goTo: "Aller à" },
    failure: {
      rejected: { title: "Rien n’a été enregistré", body: "Certaines valeurs n’ont pas été acceptées. Corrigez les champs signalés et réessayez." },
      conflict: { title: "Impossible d’enregistrer tel quel", body: "Ce que vous avez saisi entre en conflit avec quelque chose d’existant. Modifiez-le et réessayez." },
      session: { title: "Votre session est terminée", body: "Reconnectez-vous puis réessayez. Rien n’a été enregistré." },
      forbidden: { title: "Action non autorisée", body: "Votre compte n’est pas autorisé à effectuer cette modification." },
      rate: { title: "Trop de tentatives", body: "Patientez un instant puis réessayez. Rien n’a été enregistré." },
      unknown: { title: "Résultat non confirmé", body: "La demande a peut-être été enregistrée, peut-être pas. Vérifiez avant de réessayer, pour que rien ne soit enregistré deux fois." },
      server: { title: "Un problème est survenu de notre côté", body: "Rien n’a été confirmé. Réessayez dans un instant." },
    },
    retry: "Réessayer",
    dismiss: "Fermer",
    saving: "Enregistrement…",
  },
};

/**
 * The line for a failed save whose form keeps one message: what it means when the answer never came (it may have been saved),
 * when the session ended, or when requests were refused for rate; anything else is the form's own `fallback`.
 */
export function failureText(failure: FormFailure, fallback: string, language: SiteLang): string {
  const copy = formsCopy[language].failure;
  if (failure.kind === "unknown" || failure.kind === "session" || failure.kind === "rate") return copy[failure.kind].body;
  return fallback;
}
