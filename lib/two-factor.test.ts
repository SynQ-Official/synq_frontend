import { describe, expect, it } from "vitest";
import { TWO_FACTOR_CODE, twoFactorCopy, twoFactorError } from "./two-factor";

describe("two-factor helpers", () => {
  it("accepts an authenticator code or a recovery code only", () => {
    expect(["123456", "ABCD-EFGH", "abcd-efgh"].every((code) => TWO_FACTOR_CODE.test(code))).toBe(true);
    expect(["12345", "1234567", "ABCDEFGH", ""].some((code) => TWO_FACTOR_CODE.test(code))).toBe(false);
  });

  it("ends the step only when the challenge expired", () => {
    expect(twoFactorError({ status: 401, code: "TWO_FACTOR_EXPIRED" }, "en")).toEqual({ message: twoFactorCopy.en.expired, expired: true });
    expect(twoFactorError({ status: 401 }, "ar")).toEqual({ message: twoFactorCopy.ar.wrong, expired: false });
    expect(twoFactorError({ status: 429 }, "en").message).toBe(twoFactorCopy.en.tooMany);
  });

  it("has the same texts in both languages", () => {
    expect(Object.keys(twoFactorCopy.ar)).toEqual(Object.keys(twoFactorCopy.en));
  });
});
