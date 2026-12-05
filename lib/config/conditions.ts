/** The three condition pages (/care-paths/adhd …). Copy-free, so routing and config can import it on the client too. */
export const CONDITION_SLUGS = ["adhd", "bipolar-disorder", "psychosis"] as const;
export type ConditionSlug = (typeof CONDITION_SLUGS)[number];
