import type { Lang } from "@/lib/i18n/config";

/** Copy for the home page's "How it works" steps. */
type Pair = readonly [title: string, line: string];

export type HomeHowCopy = {
  how: { rail: string; eyebrow: string; titleA: string; titleB: string; intro: string; steps: readonly Pair[] };
};

export const homeHowCopy: Record<Lang, HomeHowCopy> = {
  en: {
    how: {
      rail: "How it works",
      eyebrow: "How it works",
      titleA: "Three steps,",
      titleB: "at your pace.",
      intro: "What happens after you create your account.",
      steps: [
        ["Create your account and meet Mira", "Adults sign up on their own. Mira guides a 2-minute orientation questionnaire for ADHD, bipolar disorder and psychosis. It is not a diagnosis."],
        ["Follow your days with Lumina", "A 30-second check-in on mood, energy, focus, stress and sleep, plus a journal whose sharing you control."],
        ["Connect your clinician when you choose", "You decide what is shared. A licensed professional makes every clinical decision."],
      ],
    },
  },
  ar: {
    how: {
      rail: "كيف تعمل",
      eyebrow: "كيف تعمل",
      titleA: "ثلاث خطوات،",
      titleB: "على راحتك.",
      intro: "ماذا يحدث بعد إنشاء حسابك.",
      steps: [
        ["أنشئ حسابك وتعرّف على ميرا", "يسجّل البالغون بأنفسهم. ترشدك ميرا في استبيان توجيهي مدته دقيقتان لفرط الحركة وتشتت الانتباه والاضطراب ثنائي القطب والذهان. وهو ليس تشخيصاً."],
        ["تابع أيامك مع لومينا", "تسجيل يومي في 30 ثانية للمزاج والطاقة والتركيز والتوتر والنوم، مع مفكرة تتحكم أنت بمشاركتها."],
        ["اربط مختصك متى اخترت", "أنت من يقرر ما تتم مشاركته. وكل قرار سريري يتخذه مختص مرخَّص."],
      ],
    },
  },
};
