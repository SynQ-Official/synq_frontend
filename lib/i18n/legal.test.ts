import { describe, expect, it } from "vitest";
import { legalDocuments, type LegalDocument } from "./legal";

const privacyPoints = (doc: LegalDocument) => doc.sections.flatMap((section) => section.points);

describe("legal privacy statement on private entries", () => {
  it("English privacy document states that private entries are analysed only for follow-up and emergencies, and alerts carry no text", () => {
    const [privacy] = legalDocuments.en;
    const text = privacyPoints(privacy).join("\n");
    expect(text).toContain("Your private entries are encrypted, analysed only for your personal follow-up and emergency detection, and stay invisible to your practitioner unless you agree.");
    expect(text).toContain("If danger is detected, your practitioner receives an alert with no text at all.");
    expect(text).not.toContain("never shared");
    expect(text).not.toMatch(/never analy/i);
  });

  it("Arabic privacy document carries the same two statements", () => {
    const [privacy] = legalDocuments.ar;
    const text = privacyPoints(privacy).join("\n");
    expect(text).toContain("مشفّرة، وتُحلَّل فقط لمتابعتك الشخصية ولاكتشاف حالات الطوارئ");
    expect(text).toContain("تنبيهاً دون أي نص إطلاقاً");
    expect(text).not.toContain("لا تُشارَك أبداً");
  });
});
