import { describe, expect, it } from "vitest";
import { serializeJsonLd } from "@/lib/config/json-ld";

describe("serializeJsonLd", () => {
  it("escapes '<' so a value cannot close the script tag", () => {
    const out = serializeJsonLd({ name: "</script><script>alert(1)</script>" });
    expect(out).not.toContain("</script>");
    expect(out).toContain("\\u003c/script>");
    expect(JSON.parse(out)).toEqual({ name: "</script><script>alert(1)</script>" });
  });
});
