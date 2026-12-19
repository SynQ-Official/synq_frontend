/** The three condition pages (/care-paths/adhd …). Copy-free, so routing and config can import it on the client too. */
export const CONDITION_SLUGS = ["adhd", "bipolar-disorder", "psychosis"] as const;
export type ConditionSlug = (typeof CONDITION_SLUGS)[number];

/** There is no page at /care-paths itself: it redirects to the first condition (next.config.ts). */
export const conditionPath = (slug: ConditionSlug) => `/care-paths/${slug}`;
export const CONDITION_PATHS: readonly string[] = CONDITION_SLUGS.map(conditionPath);
