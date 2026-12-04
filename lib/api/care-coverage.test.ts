import { afterEach, describe, expect, it, vi } from "vitest";
import { apiUrl } from "./config";
import { careApi } from "./patient";

const COVERAGE = {
  data: [{ assignmentId: "a1", clinicianName: "Dr Ana Ben", startsAt: "2026-12-10T08:00:00.000Z", endsAt: "2026-12-20T08:00:00.000Z", relay: null }],
  emergencyResources: ["Samaritans 116 123"],
};

afterEach(() => vi.unstubAllGlobals());

describe("careApi.coverage", () => {
  it("reads the patient's care coverage and returns the answer as sent (no envelope to open)", async () => {
    const fetchMock = vi.fn(async () => new Response(JSON.stringify(COVERAGE), { status: 200, headers: { "content-type": "application/json" } }));
    vi.stubGlobal("fetch", fetchMock);

    await expect(careApi.coverage()).resolves.toEqual(COVERAGE);

    const requested = fetchMock.mock.calls.map((call) => String((call as unknown[])[0]));
    expect(requested).toContain(apiUrl("/me/care-coverage"));
  });
});
