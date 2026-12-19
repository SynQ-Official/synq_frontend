import { describe, expect, it } from "vitest";
import { SITEMAP_ROUTES } from "@/lib/config/site";
import { conditionPath } from "@/lib/config/conditions";
import { LANGS } from "@/lib/i18n/config";
import { CONDITION_SLUGS, conditionsCopy } from "@/lib/i18n/conditions";
import { LOCALIZED_PATHS } from "@/lib/i18n/routing";

describe("condition pages copy", () => {
  for (const { code } of LANGS) {
    for (const slug of CONDITION_SLUGS) {
      const page = conditionsCopy[code].pages[slug];
      const path = conditionPath(slug);

      it(`${code} ${slug}: SEO title and description are search-friendly`, () => {
        expect(page.seo.title.length).toBeLessThanOrEqual(62);
        expect(page.seo.description.length).toBeGreaterThanOrEqual(70);
        expect(page.seo.description.length).toBeLessThanOrEqual(165);
      });

      it(`${code} ${slug}: has sections and FAQ`, () => {
        expect(page.sections.length).toBeGreaterThan(0);
        expect(page.faq.length).toBeGreaterThan(0);
      });

      it(`${code} ${slug}: is a localized, sitemapped route`, () => {
        expect(LOCALIZED_PATHS).toContain(path);
        expect(SITEMAP_ROUTES.map((route) => route.path)).toContain(path);
      });
    }
  }
});
