import { describe, expect, it } from "vitest";
import { apiErrorFrom } from "@/lib/api/errors";
import { classifyTurnFailure } from "./turn-errors";

/** The real 403 body of a message refused as unverified, when the text was flagged as a crisis. */
const flaggedRefusal = {
  statusCode: 403,
  code: "EMAIL_NOT_VERIFIED",
  message: "Verify your email to use this feature.",
  support: { level: "URGENT", emergencyResources: ["Samaritans 116 123"] },
};

describe("classifyTurnFailure", () => {
  it("a flagged refusal with its support answer is support, with the resources of that answer", () => {
    const failure = classifyTurnFailure(apiErrorFrom(flaggedRefusal, 403));
    expect(failure.kind).toBe("support");
    expect(failure.emergencyResources).toEqual(["Samaritans 116 123"]);
  });

  it("an URGENT support answer opens the crisis screen even with an empty resource list", () => {
    const failure = classifyTurnFailure(apiErrorFrom({ ...flaggedRefusal, support: { level: "URGENT", emergencyResources: [] } }, 403));
    expect(failure.kind).toBe("support");
    expect(failure.emergencyResources).toEqual([]);
  });

  it("the same refusal without a support answer is unverified, with no emergency screen", () => {
    const failure = classifyTurnFailure(apiErrorFrom({ ...flaggedRefusal, support: undefined }, 403));
    expect(failure.kind).toBe("unverified");
    expect(failure.emergencyResources).toEqual([]);
  });

  it("still opens the support card when top-level resources come with a refusal", () => {
    const failure = classifyTurnFailure(apiErrorFrom({ ...flaggedRefusal, support: undefined, emergencyResources: ["112"] }, 403));
    expect(failure.kind).toBe("support");
    expect(failure.emergencyResources).toEqual(["112"]);
  });

  it("keeps other 403 refusals generic", () => {
    expect(classifyTurnFailure(apiErrorFrom({ statusCode: 403, code: "FORBIDDEN" }, 403)).kind).toBe("other");
  });
});
