import { describe, expect, it } from "vitest";
import { ApiError } from "@/lib/api/errors";
import { classifyFailure, createSubmitGate, failureFor } from "./outcome";
import { checkPhone } from "./phone";
import { failureText } from "@/lib/i18n/forms";

describe("checkPhone", () => {
  it.each([
    ["+216 20 123 456", "contact", "TN", "+21620123456"],
    ["20 123 456", "contact", "TN", "+21620123456"],
    ["0033 6 12 34 56 78", "contact", "TN", "+33612345678"],
    ["٢٠ ١٢٣ ٤٥٦", "contact", "TN", "+21620123456"],
    ["50 123 4567", "contact", "AE", "+971501234567"],
    ["190", "emergency", "TN", "190"],
    ["١٩٠", "emergency", "TN", "190"],
    ["+216 71 123 456", "emergency", "TN", "+21671123456"],
    // pasted from a chat or contacts app: non-breaking spaces, direction marks, a byte-order mark, an Arabic-digit 00 prefix
    ["+216\u00A020\u00A0123\u00A0456", "contact", "TN", "+21620123456"],
    ["\u200E+216 20 123 456\u200F", "contact", "TN", "+21620123456"],
    ["\uFEFF+216 20 123 456", "contact", "TN", "+21620123456"],
    ["٠٠٢١٦ ٢٠ ١٢٣ ٤٥٦", "contact", "TN", "+21620123456"],
    ["190\u200F", "emergency", "TN", "190"],
  ] as const)("accepts %s (%s, %s)", (raw, kind, country, phone) => {
    expect(checkPhone(raw, kind, country)).toEqual({ ok: true, phone });
  });

  it.each([
    ["+216 12 345", "contact", "phoneNotPossible"],
    ["+216 10 123 456", "contact", "phoneNotValid"],
    ["+971 50 123 456", "contact", "phoneNotValid"],
    ["", "contact", "isPhone"],
    ["call me", "contact", "isPhone"],
    ["+216 20 123 456 ext 5", "emergency", "isPhone"],
    ["1234567", "emergency", "phoneNotPossible"],
  ] as const)("refuses %s as a %s number", (raw, kind, code) => {
    const verdict = checkPhone(raw, kind, "TN");
    expect(verdict.ok).toBe(false);
    if (!verdict.ok) expect(verdict.code).toBe(code);
  });

  it("does not take a short code as a person's number", () => {
    expect(checkPhone("112", "contact", "TN").ok).toBe(false);
  });
});

describe("classifyFailure", () => {
  const api = (status: number, code?: string, payload?: unknown) => new ApiError("x", status, code, payload);
  it.each([
    [new ApiError("x", 0, "NETWORK_ERROR"), "unknown"],
    [new ApiError("x", 0, "TIMEOUT"), "unknown"],
    [api(504), "unknown"],
    [api(503), "unknown"],
    [api(401), "session"],
    [api(403), "forbidden"],
    [api(409, "ACCOUNT_EXISTS"), "conflict"],
    [api(429), "rate"],
    [api(500), "server"],
    [api(400), "rejected"],
    [api(422), "rejected"],
    [new TypeError("fetch failed"), "unknown"],
  ] as const)("reads %# as %s", (error, kind) => expect(classifyFailure(error).kind).toBe(kind));

  it("keeps the fields and the business code the API gave", () => {
    const failure = classifyFailure(api(409, "ACCOUNT_EXISTS", { errors: [{ field: "email", code: "taken" }] }));
    expect(failure).toMatchObject({ code: "ACCOUNT_EXISTS", status: 409, fields: [{ field: "email", code: "taken" }] });
    expect(failureFor(failure, "email")?.code).toBe("taken");
    expect(failureFor(failure, "phone")).toBeUndefined();
    expect(failureFor(null, "phone")).toBeUndefined();
  });
});

describe("createSubmitGate", () => {
  it("lets one request in at a time, and the next one in after it leaves", () => {
    const gate = createSubmitGate();
    expect(gate.enter()).toBe(true);
    expect(gate.enter()).toBe(false);
    expect(gate.busy).toBe(true);
    gate.leave();
    expect(gate.enter()).toBe(true);
  });
});

describe("failureText", () => {
  const text = (error: unknown, lang: "en" | "ar" | "fr" = "en") => failureText(classifyFailure(error), "FALLBACK", lang);
  it("says a lost connection may have saved, in each language", () => {
    expect(text(new ApiError("x", 0, "NETWORK_ERROR"))).toMatch(/may or may not/);
    expect(text(new ApiError("x", 504), "ar")).toMatch(/[\u0600-\u06FF]/);
    expect(text(new ApiError("x", 0, "TIMEOUT"), "fr")).toMatch(/peut-être/);
  });
  it("keeps the form's own line for anything else", () => {
    expect(text(new ApiError("x", 400))).toBe("FALLBACK");
    expect(text(new ApiError("x", 500))).toBe("FALLBACK");
  });
});
