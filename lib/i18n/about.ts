import type { SiteLang } from "@/lib/i18n/config";

/** Copy for /about: who builds SynQ and what it stands for. The founders themselves come from lib/i18n/team.ts. */
export type AboutCopy = {
  seoTitle: string;
  seoDescription: string;
  eyebrow: string;
  titleA: string;
  titleB: string;
  intro: string;
  principlesLabel: string;
  principles: readonly [{ title: string; body: string }, { title: string; body: string }, { title: string; body: string }];
  contactTitle: string;
  contactBody: string;
  contactCta: string;
};

const en: AboutCopy = {
  seoTitle: "About SynQ: the team and what we stand for",
  seoDescription: "SynQ is built in Tunisia by Roua Bellasoued and Chedi Ouerghi. Meet the founders and read the principles behind support for ADHD, bipolar disorder and psychosis.",
  eyebrow: "About SynQ",
  titleA: "Built in Tunisia,",
  titleB: "for care between appointments.",
  intro: "SynQ gives adults, parents and clinicians one place to follow ADHD, bipolar disorder and psychosis between appointments. Patients choose what a clinician sees. SynQ never diagnoses.",
  principlesLabel: "What we stand for",
  principles: [
    { title: "The clinician decides.", body: "Mira orients and Lumina keeps the thread, but a licensed professional makes every clinical decision." },
    { title: "You choose what is shared.", body: "Your journal is private by default. Your clinician sees only what you switch on, and you can change it at any time." },
    { title: "Not an emergency service.", body: "Emergency numbers are one tap away on every page. SynQ cannot respond to emergencies." },
  ],
  contactTitle: "Write to us.",
  contactBody: "Questions about SynQ, your data or working with us? We reply by e-mail.",
  contactCta: "Contact support",
};

const ar: AboutCopy = {
  seoTitle: "عن SynQ: الفريق وما نؤمن به",
  seoDescription: "بُنيت SynQ في تونس على يد Roua Bellasoued وChedi Ouerghi. تعرّف على المؤسسَين والمبادئ التي يقوم عليها دعم فرط الحركة وتشتت الانتباه والاضطراب ثنائي القطب والذهان.",
  eyebrow: "عن SynQ",
  titleA: "صُنعت في تونس،",
  titleB: "للرعاية بين المواعيد.",
  intro: "تمنح SynQ البالغين والأهل والمختصين مكاناً واحداً لمتابعة فرط الحركة وتشتت الانتباه والاضطراب ثنائي القطب والذهان بين المواعيد. المريض هو من يقرر ما يراه المختص. وSynQ لا تشخّص أبداً.",
  principlesLabel: "ما نؤمن به",
  principles: [
    { title: "المختص هو من يقرر.", body: "ميرا توجّه ولومينا تحفظ الخيط، لكن كل قرار سريري يتخذه مختص مرخّص." },
    { title: "أنت تختار ما يُشارَك.", body: "مفكرتك خاصة افتراضياً. لا يرى مختصك إلا ما تفعّله، ويمكنك تغيير ذلك في أي وقت." },
    { title: "ليست خدمة طوارئ.", body: "أرقام الطوارئ على بُعد نقرة واحدة في كل صفحة. لا تستطيع SynQ الاستجابة لحالات الطوارئ." },
  ],
  contactTitle: "راسلنا.",
  contactBody: "أسئلة عن SynQ أو بياناتك أو العمل معنا؟ نردّ بالبريد الإلكتروني.",
  contactCta: "تواصل مع الدعم",
};

const fr: AboutCopy = {
  seoTitle: "À propos de SynQ : l'équipe et nos principes",
  seoDescription: "SynQ est conçu en Tunisie par Roua Bellasoued et Chedi Ouerghi. Découvrez les fondateurs et les principes qui guident l'accompagnement du TDAH, du trouble bipolaire et de la psychose.",
  eyebrow: "À propos de SynQ",
  titleA: "Conçu en Tunisie,",
  titleB: "pour le soin entre les rendez-vous.",
  intro: "SynQ offre aux adultes, aux parents et aux cliniciens un lieu unique pour suivre le TDAH, le trouble bipolaire et la psychose entre les rendez-vous. Le patient choisit ce que voit le clinicien. SynQ ne pose jamais de diagnostic.",
  principlesLabel: "Nos principes",
  principles: [
    { title: "Le clinicien décide.", body: "Mira oriente et Lumina garde le fil, mais chaque décision clinique revient à un professionnel habilité." },
    { title: "Vous choisissez ce qui est partagé.", body: "Votre journal est privé par défaut. Votre clinicien ne voit que ce que vous activez, et vous pouvez le modifier à tout moment." },
    { title: "Pas un service d'urgence.", body: "Les numéros d'urgence sont à un geste de distance sur chaque page. SynQ ne peut pas répondre aux urgences." },
  ],
  contactTitle: "Écrivez-nous.",
  contactBody: "Une question sur SynQ, vos données ou une collaboration ? Nous répondons par e-mail.",
  contactCta: "Contacter l'assistance",
};

export const aboutCopy: Record<SiteLang, AboutCopy> = { en, ar, fr };
