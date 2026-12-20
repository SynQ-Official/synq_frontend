import { describe, expect, it } from "vitest";
import { faqPageNode } from "@/components/agents/AgentJsonLd";
import { homeSpacesCopy } from "./homeSpaces";

describe("home FAQ structured data", () => {
  it.each(["en", "fr", "ar"] as const)("%s: carries every question the home page shows, with the emergency number filled in", (lang) => {
    const { items } = homeSpacesCopy[lang].faq;
    const node = faqPageNode("/", lang, items);
    expect(node.mainEntity.map((question) => question.name)).toEqual(items.map(([question]) => question));
    expect(JSON.stringify(node)).not.toContain("{tn}");
  });
});
