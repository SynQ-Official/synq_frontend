import type { SupportReason } from "./api";
import { familyCopy } from "./copy";

const MAX_LINES = 2;

/** Up to two lines saying why a suggestion is shown. An unknown tag is shown as the raw tag. */
export function reasonLines(reasons: SupportReason[], lang: "en" | "ar"): string[] {
  const copy = familyCopy[lang];
  const tagLabel = (tag: string) => (copy.difficulty as Record<string, string>)[tag] ?? tag;
  return reasons.slice(0, MAX_LINES).map((reason) => {
    switch (reason.code) {
      case "difficulty": {
        const tag = tagLabel(reason.tag);
        if (reason.count === null) return copy.reasons.difficulty(tag);
        return reason.count === 1 ? copy.reasons.difficultyOnce(tag) : copy.reasons.difficultyCount(tag, reason.count);
      }
      case "parent_strain": return copy.reasons.parentStrain;
      case "low_effort": return copy.reasons.lowEffort;
      case "method_hard_to_apply": return copy.reasons.methodHard;
    }
  });
}
