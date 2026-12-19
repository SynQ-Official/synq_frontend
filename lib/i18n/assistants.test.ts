import { describe, expect, it } from "vitest";
import { faqPageNode } from "@/components/agents/AgentJsonLd";
import { assistantsCopy } from "./assistants";

describe("assistants' questions", () => {
  it.each(["en", "fr", "ar"] as const)("%s: the structured data carries the emergency number, never its placeholder", (lang) => {
    const items = [...assistantsCopy[lang].mira.faq, ...assistantsCopy[lang].lumina.faq, ...assistantsCopy[lang].psy.faq];
    const text = JSON.stringify(faqPageNode("/mira", lang, items));
    expect(text).not.toContain("{tn}");
    expect(text).toContain("190");
  });
});
