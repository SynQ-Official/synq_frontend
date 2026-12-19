import type { SiteLang } from "@/lib/i18n/config";

/** Copy for the home page's "How it works" steps. */
export type HomeHowCopy = {
  how: { rail: string; eyebrow: string; titleA: string; titleB: string; steps: readonly string[] };
};

export const homeHowCopy: Record<SiteLang, HomeHowCopy> = {
  en: {
    how: {
      rail: "How it works",
      eyebrow: "How it works",
      titleA: "Three steps,",
      titleB: "at your pace.",
      steps: ["You create an account.", "You keep track of what matters day to day.", "Sharing with a clinician happens with consent."],
    },
  },
  ar: {
    how: {
      rail: "كيف تعمل",
      eyebrow: "كيف تعمل",
      titleA: "ثلاث خطوات،",
      titleB: "على راحتك.",
      steps: ["تنشئ حساباً.", "تتابع ما يهمّك يومياً.", "تتم المشاركة مع الأخصائي بالموافقة."],
    },
  },
  fr: {
    how: {
      rail: "Fonctionnement",
      eyebrow: "Comment ça marche",
      titleA: "Trois étapes,",
      titleB: "à votre rythme.",
      steps: ["Vous créez un compte.", "Vous suivez l'essentiel au quotidien.", "Le partage avec le clinicien se fait avec accord."],
    },
  },
};
