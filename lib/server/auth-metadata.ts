import type { Metadata } from "next";
import { ROUTES } from "@/lib/config/routes";
import { pageMetadata } from "@/lib/config/site";
import { requestSavedLanguage } from "@/lib/server/request-language";

type Meta = { title: string; description: string };

/** Tab titles of the account screens (noindex). They follow the saved language, like the screens; Arabic keeps English for now. */
const AUTH_META = {
  signIn: {
    path: ROUTES.signIn,
    en: { title: "Sign in", description: "Sign in to your private SynQ space to continue your daily check-ins and follow your progress." },
    fr: { title: "Se connecter", description: "Connectez-vous à votre espace SynQ privé pour poursuivre vos points quotidiens et suivre votre évolution." },
  },
  signUp: {
    path: ROUTES.signUp,
    en: { title: "Create your account", description: "Create your SynQ account to follow your mood, energy, focus and sleep day by day, privately." },
    fr: { title: "Créer votre compte", description: "Créez votre compte SynQ pour suivre au jour le jour, en privé, votre humeur, votre énergie, votre concentration et votre sommeil." },
  },
  forgotPassword: {
    path: ROUTES.forgotPassword,
    en: { title: "Forgot password", description: "Request a link to choose a new password for your private SynQ space." },
    fr: { title: "Mot de passe oublié", description: "Recevez un lien pour choisir un nouveau mot de passe pour votre espace SynQ privé." },
  },
  resetPassword: {
    path: ROUTES.resetPassword,
    en: { title: "Reset password", description: "Choose a new password for your private SynQ space." },
    fr: { title: "Nouveau mot de passe", description: "Choisissez un nouveau mot de passe pour votre espace SynQ privé." },
  },
  verifyEmail: {
    path: ROUTES.verifyEmail,
    en: { title: "Confirm your e-mail", description: "Confirm the e-mail address of your private SynQ account." },
    fr: { title: "Confirmer votre adresse e-mail", description: "Confirmez l'adresse e-mail de votre compte SynQ privé." },
  },
  changePassword: {
    path: ROUTES.changePassword,
    en: { title: "Choose your password", description: "Replace the temporary password your care team gave you with one only you know." },
    fr: { title: "Choisir votre mot de passe", description: "Remplacez le mot de passe temporaire donné par votre équipe de soins par un mot de passe connu de vous seul." },
  },
  adultConsent: {
    path: ROUTES.adultConsent,
    en: { title: "Welcome to your adult account", description: "Confirm your own adult account and what it means for your care team." },
    fr: { title: "Bienvenue dans votre compte adulte", description: "Confirmez votre propre compte adulte et ce que cela change pour votre équipe de soins." },
  },
} satisfies Record<string, { path: string; en: Meta; fr: Meta }>;

/** noindex metadata of an account screen, in French when that is the visitor's saved language. */
export async function authMetadata(key: keyof typeof AUTH_META): Promise<Metadata> {
  const { path, en, fr } = AUTH_META[key];
  const copy = (await requestSavedLanguage()) === "fr" ? fr : en;
  return pageMetadata({ ...copy, path, noindex: true });
}
