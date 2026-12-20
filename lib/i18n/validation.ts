import type { SiteLang } from "@/lib/i18n/config";

/**
 * What a field-level API refusal says, by `errors[].code` (the list lives in synq_backend docs/validation/error-codes.md).
 * An unknown code gets GENERIC, never the API's English sentence. Every Arabic and French string is for review by a native speaker.
 */
type Text = Record<SiteLang, string>;

const REQUIRED: Text = { en: "This field is required.", ar: "هذا الحقل مطلوب.", fr: "Ce champ est obligatoire." };
const BAD_DATE: Text = { en: "Enter a date that exists.", ar: "أدخل تاريخًا موجودًا.", fr: "Saisissez une date qui existe." };
const OUT_OF_RANGE: Text = { en: "This number is out of range.", ar: "هذا الرقم خارج النطاق المسموح.", fr: "Ce nombre est hors limites." };
const BAD_PASSWORD: Text = { en: "Choose a stronger password.", ar: "اختر كلمة مرور أقوى.", fr: "Choisissez un mot de passe plus robuste." };

export const GENERIC: Text = { en: "Check this value and try again.", ar: "تحقق من هذه القيمة وحاول مرة أخرى.", fr: "Vérifiez cette valeur et réessayez." };

const MESSAGES: Record<string, Text> = {
  isNotEmpty: REQUIRED,
  isDefined: REQUIRED,
  required: REQUIRED,
  maxLength: { en: "This text is too long.", ar: "هذا النص طويل جدًا.", fr: "Ce texte est trop long." },
  minLength: { en: "This text is too short.", ar: "هذا النص قصير جدًا.", fr: "Ce texte est trop court." },
  min: OUT_OF_RANGE,
  max: OUT_OF_RANGE,
  isInRange: OUT_OF_RANGE,
  outOfRange: OUT_OF_RANGE,
  thresholdRange: OUT_OF_RANGE,
  isEmail: { en: "Enter a valid email address.", ar: "أدخل عنوان بريد إلكتروني صالحًا.", fr: "Saisissez une adresse e-mail valide." },
  isPhone: { en: "Enter a valid phone number.", ar: "أدخل رقم هاتف صالحًا.", fr: "Saisissez un numéro de téléphone valide." },
  phoneCountryRequired: {
    en: "Add the country code (for example +216) or choose a country.",
    ar: "أضف رمز الدولة (مثل ‎+216) أو اختر الدولة.",
    fr: "Ajoutez l’indicatif du pays (par exemple +216) ou choisissez un pays.",
  },
  phoneNotPossible: {
    en: "This number has the wrong number of digits for its country.",
    ar: "عدد أرقام هذا الرقم غير صحيح لهذه الدولة.",
    fr: "Ce numéro n’a pas le bon nombre de chiffres pour son pays.",
  },
  phoneNotValid: {
    en: "This number does not exist in its country. Check it.",
    ar: "هذا الرقم غير موجود في هذه الدولة. تحقق منه.",
    fr: "Ce numéro n’existe pas dans son pays. Vérifiez-le.",
  },
  isPhoneCountry: { en: "Choose a valid country.", ar: "اختر دولة صالحة.", fr: "Choisissez un pays valide." },
  isISO31661Alpha2: { en: "Choose a valid country.", ar: "اختر دولة صالحة.", fr: "Choisissez un pays valide." },
  isDateString: BAD_DATE,
  isIso8601: BAD_DATE,
  isLocalDay: BAD_DATE,
  INVALID_BIRTH_DATE: BAD_DATE,
  isNotBefore: { en: "The end cannot be before the start.", ar: "لا يمكن أن تكون النهاية قبل البداية.", fr: "La fin ne peut pas précéder le début." },
  inFuture: { en: "This date cannot be in the future.", ar: "لا يمكن أن يكون هذا التاريخ في المستقبل.", fr: "Cette date ne peut pas être dans le futur." },
  inPast: { en: "This date has already passed.", ar: "هذا التاريخ قد مضى.", fr: "Cette date est déjà passée." },
  isTimeZone: { en: "Choose a valid time zone.", ar: "اختر منطقة زمنية صالحة.", fr: "Choisissez un fuseau horaire valide." },
  isUrl: { en: "Enter a link starting with https://", ar: "أدخل رابطًا يبدأ بـ https://", fr: "Saisissez un lien commençant par https://" },
  isStrongPassword: BAD_PASSWORD,
  policy: BAD_PASSWORD,
  mismatch: { en: "The two passwords do not match.", ar: "كلمتا المرور غير متطابقتين.", fr: "Les deux mots de passe ne correspondent pas." },
  taken: { en: "Already in use. Choose another.", ar: "مستخدم بالفعل. اختر قيمة أخرى.", fr: "Déjà utilisé. Choisissez-en un autre." },
  mustAccept: { en: "Please accept to continue.", ar: "يرجى الموافقة للمتابعة.", fr: "Veuillez accepter pour continuer." },
  equals: { en: "Please accept to continue.", ar: "يرجى الموافقة للمتابعة.", fr: "Veuillez accepter pour continuer." },
  UNDER_18: { en: "You must be 18 or older to create this account.", ar: "يجب أن يكون عمرك 18 عامًا أو أكثر لإنشاء هذا الحساب.", fr: "Vous devez avoir 18 ans ou plus pour créer ce compte." },
  containsNullByte: { en: "This text contains a character that cannot be saved.", ar: "يحتوي هذا النص على رمز لا يمكن حفظه.", fr: "Ce texte contient un caractère qui ne peut pas être enregistré." },
};

/** The message for an API field code, in the reader's language. */
export function validationMessage(code: string | undefined, language: SiteLang): string {
  return (code && MESSAGES[code] ? MESSAGES[code] : GENERIC)[language];
}
