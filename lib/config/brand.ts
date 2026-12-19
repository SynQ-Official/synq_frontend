export const BRAND = {
    name: "SynQ",
    arabicName: "SynQ",
    description: "Clinic-led support between appointments for ADHD, bipolar disorder and psychosis.",
} as const;

/**
 * How to reach SynQ. SynQ shows `email`; clicking it opens a message to `inbox`. Phone and address stay empty until the company provides them.
 * Each field is shown on /privacy and the support screen only when set (never invented, never a placeholder).
 */
export const CONTACT: { email: string | null; inbox: string; phone: string | null; address: string | null } = {
    /** Shown to visitors. */
    email: "contact@synqae.com",
    /** Where the mail link actually goes. */
    inbox: "info@synqae.com",
    phone: null,
    address: "Tunisia",
};

/**
 * Official profiles (LinkedIn, X, Instagram…), emitted as `sameAs` in the Organization JSON-LD.
 * Only real profiles provided by the owner: none is guessed.
 */
export const LINKEDIN_URL = "https://www.linkedin.com/company/synq971/";
export const SOCIAL_PROFILES: readonly string[] = [LINKEDIN_URL];

// Emergency and crisis numbers live in config/emergency.ts.
