import { afterEach, describe, expect, it, vi } from "vitest";
import { apiUrl } from "@/lib/api/config";
import { familyApi } from "./api";

const COVERAGE = {
  data: [{ startsAt: "2026-12-10T08:00:00.000Z", endsAt: "2026-12-20T08:00:00.000Z", clinicianName: null, relay: { name: null } }],
  emergencyResources: ["Samaritans 116 123"],
};

afterEach(() => vi.unstubAllGlobals());

describe("familyApi.careCoverage", () => {
  it("reads one child's care coverage through the parent session", async () => {
    const fetchMock = vi.fn(async (url: string) => {
      // The parent session is refreshed first; the coverage answer is the body as sent.
      if (url.includes("/api/family-session/")) return new Response(JSON.stringify({ access_token: "tok" }), { status: 200, headers: { "content-type": "application/json" } });
      return new Response(JSON.stringify(COVERAGE), { status: 200, headers: { "content-type": "application/json" } });
    });
    vi.stubGlobal("fetch", fetchMock);

    await expect(familyApi.careCoverage("child-1")).resolves.toEqual(COVERAGE);

    const requested = fetchMock.mock.calls.map((call) => String(call[0]));
    expect(requested).toContain(apiUrl("/parent/children/child-1/care-coverage"));
  });
});
