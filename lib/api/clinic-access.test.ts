import { afterEach, describe, expect, it, vi } from "vitest";
import { clinicAccessApi, invalidClinicAccessFields, type ClinicAccessInput } from "./clinic-access";

const valid: ClinicAccessInput = { fullName: "Dr Test", email: "doctor@example.com", clinicName: "Test Clinic", country: "AE", phone: "", message: "" };

afterEach(() => vi.unstubAllGlobals());

describe("clinic access form", () => {
  it("accepts a complete request without the optional fields", () => {
    expect(invalidClinicAccessFields(valid)).toEqual([]);
  });

  it("lists every field to correct, in form order", () => {
    expect(invalidClinicAccessFields({ fullName: " ", email: "nope", clinicName: "", country: "", phone: "call me", message: "" })).toEqual([
      "fullName",
      "email",
      "clinicName",
      "phone",
      "country",
    ]);
  });

  it("posts to the public route without a session", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify({ received: true }), { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
    await clinicAccessApi.send(valid, "AR");
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toMatch(/\/api\/v1\/clinic-access-requests$/);
    expect(init.headers.Authorization).toBeUndefined();
    expect(JSON.parse(init.body)).toEqual({ ...valid, language: "AR" });
  });
});
