import { afterEach, describe, expect, it, vi } from "vitest";
import { clinicAccessApi, invalidClinicAccessFields, type ClinicAccessInput } from "./clinic-access";

const valid: ClinicAccessInput = { fullName: "Dr Test", email: "doctor@example.com", clinicName: "Test Clinic", country: "TN", phone: "", message: "" };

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

describe("the phone of a clinic access request", () => {
  it("accepts a Tunisian national number and an international one, and an empty phone", () => {
    for (const phone of ["", "71 123 456", "+33 6 12 34 56 78"]) expect(invalidClinicAccessFields({ ...valid, phone })).toEqual([]);
  });

  it("refuses a number the API would refuse (right length, no such prefix; a short code)", () => {
    for (const phone of ["10 123 456", "190", "+216 10 123 456"]) expect(invalidClinicAccessFields({ ...valid, phone })).toEqual(["phone"]);
  });
});
