import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";
import { proxy } from "@/proxy";

const ORIGIN = "http://localhost:3001";
const get = (path: string, cookie?: string, acceptLanguage?: string) =>
  proxy(new NextRequest(`${ORIGIN}${path}`, { headers: { ...(cookie ? { cookie } : {}), ...(acceptLanguage ? { "accept-language": acceptLanguage } : {}) } }));

describe("language cookie through the proxy", () => {
  it("follows a legacy-only vitamind-language=ar to the Arabic home page", () => {
    const res = get("/", "vitamind-language=ar");
    expect(res.status).toBe(307);
    expect(res.headers.get("location")).toBe(`${ORIGIN}/ar`);
  });

  it("expires the legacy language cookie on a localized page that sets the new one", () => {
    const res = get("/ar/mira", "vitamind-language=ar");
    expect(res.headers.get("x-middleware-rewrite")).toBe(`${ORIGIN}/mira`);
    const cookies = res.headers.getSetCookie();
    expect(cookies.some((c) => c.startsWith("vitamind-language=;") && c.includes("Max-Age=0"))).toBe(true);
    expect(cookies.some((c) => c.startsWith("synq-language=ar"))).toBe(true);
  });

  it("serves /fr/mira as /mira in French and saves the choice", () => {
    const res = get("/fr/mira");
    expect(res.headers.get("x-middleware-rewrite")).toBe(`${ORIGIN}/mira`);
    expect(res.headers.getSetCookie().some((c) => c.startsWith("synq-language=fr"))).toBe(true);
  });

  it("sends /fr pages that have no French version to English", () => {
    const res = get("/fr/invite");
    expect(res.status).toBe(307);
    expect(res.headers.get("location")).toBe(`${ORIGIN}/invite`);
  });

  it("follows a saved French choice and a French browser to /fr on the home page only", () => {
    expect(get("/", "synq-language=fr").headers.get("location")).toBe(`${ORIGIN}/fr`);
    expect(get("/", undefined, "fr-FR,fr;q=0.9,en;q=0.8").headers.get("location")).toBe(`${ORIGIN}/fr`);
    expect(get("/", "synq-language=en", "fr-FR").headers.get("location")).toBeNull();
    expect(get("/mira", undefined, "fr-FR").headers.get("location")).toBeNull();
  });

  it("keeps a French reader's choice on a page that has no French version", () => {
    const res = get("/invite", "synq-language=fr");
    expect(res.headers.get("location")).toBeNull();
    expect(res.headers.getSetCookie().some((c) => c.startsWith("synq-language=en"))).toBe(false);
  });
});
