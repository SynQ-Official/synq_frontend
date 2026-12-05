import type { Lang } from "@/lib/i18n/config";

/** Voice dictation wording, shared by the journal and the Mira composer. */
const DICTATION_COPY = {
  en: {
    start: "Dictate", stop: "Stop dictating", withdraw: "Turn off voice dictation",
    listening: "Listening… pause to finish a sentence",
    refused: "The microphone is not allowed. You can keep writing; your text is untouched.",
    failed: "Dictation stopped. Your text is still here.",
    full: "The text is full, so dictation has stopped.",
    paused: "Dictation pauses while your entry is saved.",
    consentTitle: "Write with your voice?",
    consentBody: "Your browser's speech service may send what you say to the company that makes the browser, to turn it into text. SynQ does not store your audio. Dictation stays off until you choose it here.",
    consentCheck: "I understand, and I want to use voice dictation.",
    consentConfirm: "Turn on dictation",
    cancel: "Cancel",
  },
  ar: {
    start: "الإملاء الصوتي", stop: "أوقف الإملاء", withdraw: "ألغِ الموافقة على الإملاء الصوتي",
    listening: "أستمع… توقّف قليلًا لإنهاء الجملة",
    refused: "لم يُسمح باستخدام الميكروفون. يمكنك متابعة الكتابة، ونصّك لم يتغيّر.",
    failed: "توقّف الإملاء. نصّك ما زال هنا.",
    full: "النص امتلأ، لذا توقّف الإملاء.",
    paused: "يتوقف الإملاء أثناء حفظ مدخلتك.",
    consentTitle: "هل تكتب بصوتك؟",
    consentBody: "قد ترسل خدمة الكلام في متصفحك ما تقوله إلى الشركة التي تصنع المتصفح لتحويله إلى نص. لا يحفظ SynQ صوتك. يبقى الإملاء متوقفًا حتى تختاره هنا.",
    consentCheck: "فهمتُ، وأريد استخدام الإملاء الصوتي.",
    consentConfirm: "تشغيل الإملاء",
    cancel: "إلغاء",
  },
};

export type DictationCopy = (typeof DICTATION_COPY)["en"];

export function dictationCopy(language: Lang): DictationCopy {
  return DICTATION_COPY[language];
}
