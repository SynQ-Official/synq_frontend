import { describe, expect, it } from "vitest";
import { apiErrorFrom, fieldErrorsOf } from "./errors";

const body = {
  statusCode: 400,
  code: "VALIDATION_FAILED",
  message: ["phone is not a number of its country"],
  errors: [{ field: "phone", code: "phoneNotValid" }, { field: "contacts.1.phone", code: "phoneCountryRequired" }, { field: 3 }, null],
};

describe("field errors", () => {
  it("keeps only well-formed entries, in the API's order", () => {
    expect(fieldErrorsOf(body)).toEqual([{ field: "phone", code: "phoneNotValid" }, { field: "contacts.1.phone", code: "phoneCountryRequired" }]);
  });

  it.each([[undefined], [null], ["x"], [{}], [{ errors: "nope" }]])("is empty for %j", (payload) => {
    expect(fieldErrorsOf(payload)).toEqual([]);
  });

  it("is read from an ApiError, by field or by a path below it", () => {
    const error = apiErrorFrom(body, 400);
    expect(error.fieldCode("phone")).toBe("phoneNotValid");
    expect(error.fieldCode("contacts")).toBe("phoneCountryRequired");
    expect(error.fieldCode("email")).toBeUndefined();
  });
});
