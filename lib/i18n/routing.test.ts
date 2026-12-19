import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { FR_PATHS, LOCALIZED_PATHS, followsSavedLanguage, hasTwin, isLocalizedPath, localizedHref, localizedPath, offersFrench, splitLangPrefix } from "@/lib/i18n/routing";
import { languageAlternates } from "@/lib/config/site";

describe("localized URLs", () => {
  it("puts Arabic under /ar and leaves English at the root", () => {
    expect(localizedPath("/mira", "ar")).toBe("/ar/mira");
    expect(localizedPath("/", "ar")).toBe("/ar");
    expect(localizedPath("/mira", "en")).toBe("/mira");
  });
  it("never prefixes app routes", () => {
    expect(isLocalizedPath("/dashboard")).toBe(false);
    expect(localizedPath("/dashboard", "ar")).toBe("/dashboard");
  });
  it("splits the prefix back off, without matching look-alike paths", () => {
    expect(splitLangPrefix("/ar/care-paths/adhd")).toEqual({ lang: "ar", path: "/care-paths/adhd" });
    expect(splitLangPrefix("/ar")).toEqual({ lang: "ar", path: "/" });
    expect(splitLangPrefix("/arabic")).toEqual({ lang: "en", path: "/arabic" });
  });
  it("round-trips every public page", () => {
    for (const path of LOCALIZED_PATHS) expect(splitLangPrefix(localizedPath(path, "ar"))).toEqual({ lang: "ar", path });
  });
  it("lists en, ar and x-default as hreflang alternates", () => {
    expect(languageAlternates("/support")).toEqual({ en: "/support", ar: "/ar/support", fr: "/fr/support", "x-default": "/support" });
  });
});

describe("localized links", () => {
  it("keeps the query and hash, and leaves English, app routes and external URLs alone", () => {
    expect(localizedHref("/mira#flow", "ar")).toBe("/ar/mira#flow");
    expect(localizedHref("/?from=x", "ar")).toBe("/ar?from=x");
    expect(localizedHref("/mira#flow", "en")).toBe("/mira#flow");
    expect(localizedHref("/dashboard", "ar")).toBe("/dashboard");
    expect(localizedHref("https://example.com/mira", "ar")).toBe("https://example.com/mira");
    expect(localizedHref("#cta", "ar")).toBe("#cta");
  });
});

describe("saved Arabic on an English URL", () => {
  const origin = "https://synq.test";
  it("always follows on the home page", () => {
    expect(followsSavedLanguage("/", null, origin)).toBe(true);
  });
  it("lets a deep link opened directly stay English", () => {
    expect(followsSavedLanguage("/mira", null, origin)).toBe(false);
    expect(followsSavedLanguage("/mira", "https://www.google.com/", origin)).toBe(false);
    expect(followsSavedLanguage("/mira", "not a url", origin)).toBe(false);
  });
  it("keeps the language of the page the link was followed from", () => {
    expect(followsSavedLanguage("/mira", `${origin}/ar/lumina`, origin)).toBe(true);
    expect(followsSavedLanguage("/help", `${origin}/dashboard`, origin)).toBe(true);
    expect(followsSavedLanguage("/mira", `${origin}/lumina`, origin)).toBe(false);
  });
  it("treats a page's own Arabic twin as the language switch, not a link", () => {
    expect(followsSavedLanguage("/privacy", `${origin}/ar/privacy`, origin)).toBe(false);
  });
});

describe("proxy matcher", () => {
  // Next only accepts literal matchers, so the list in proxy.ts is a copy: it must cover every localized page.
  it("matches every localized path and its Arabic twin", () => {
    const source = readFileSync("proxy.ts", "utf8");
    for (const path of LOCALIZED_PATHS) expect(source).toContain(`"${path}"`);
    expect(source).toContain('"/ar/:path*"');
  });
});

describe("French public pages", () => {
  it("puts French under /fr, on every public page", () => {
    expect(localizedPath("/mira", "fr")).toBe("/fr/mira");
    expect(localizedPath("/", "fr")).toBe("/fr");
    expect(localizedPath("/invite", "fr")).toBe("/fr/invite");
    expect(localizedPath("/dashboard", "fr")).toBe("/dashboard");
    expect(localizedHref("/care-paths/adhd#faq", "fr")).toBe("/fr/care-paths/adhd#faq");
    expect(splitLangPrefix("/fr")).toEqual({ lang: "fr", path: "/" });
    expect(splitLangPrefix("/french")).toEqual({ lang: "en", path: "/french" });
    for (const path of FR_PATHS) expect(splitLangPrefix(localizedPath(path, "fr"))).toEqual({ lang: "fr", path });
  });
  it("lists fr in hreflang only where the page exists in French", () => {
    expect(languageAlternates("/mira")).toEqual({ en: "/mira", ar: "/ar/mira", fr: "/fr/mira", "x-default": "/mira" });
    expect(languageAlternates("/dashboard")).not.toHaveProperty("fr");
  });
  it("is covered by the proxy matcher", () => {
    expect(readFileSync("proxy.ts", "utf8")).toContain('"/fr/:path*"');
  });
});
describe("French on account screens", () => {
  it("offers French on the sign-in screen, but gives it no /fr URL", () => {
    expect(offersFrench("/auth/signin")).toBe(true);
    expect(hasTwin("/auth/signin", "fr")).toBe(false);
  });
  it("offers French on public pages, and not on app routes", () => {
    expect(offersFrench("/mira")).toBe(true);
    expect(offersFrench("/dashboard")).toBe(false);
  });
});
