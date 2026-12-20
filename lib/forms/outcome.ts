import { ApiError, type FieldError } from "@/lib/api/errors";

/**
 * What a failed save means for the person, whatever the form:
 * - `rejected`: the API read the request and refused some values (400/422): fix the fields, nothing was saved.
 * - `conflict`: the API refused it as it stands (409): the form says why in its own words.
 * - `session`: signed out (401): sign in again, then retry.
 * - `forbidden`: not allowed (403): retrying cannot help.
 * - `rate`: too many requests (429): wait, then retry.
 * - `unknown`: no answer in time, no connection, or a gateway error: the request MAY have been saved, so check before sending again.
 * - `server`: the API failed (500): nothing is confirmed either way, retrying is safe for an idempotent save.
 */
export type FailureKind = "rejected" | "conflict" | "session" | "forbidden" | "rate" | "unknown" | "server";

export interface FormFailure {
  kind: FailureKind;
  /** The fields the API refused, with stable codes; empty when it named none. */
  fields: FieldError[];
  /** The API's own `code` (a business refusal such as ACCOUNT_EXISTS), for the form to branch on. */
  code?: string;
  status: number;
}

const GATEWAY = new Set([502, 503, 504]);

/** Reads any thrown value. Anything that is not an `ApiError` (a dropped connection inside a server action) is `unknown`. */
export function classifyFailure(error: unknown): FormFailure {
  if (!(error instanceof ApiError)) return { kind: "unknown", fields: [], status: 0 };
  const { status, code } = error;
  const base = { fields: error.fieldErrors, code, status };
  if (error.isNetwork || error.isTimeout || GATEWAY.has(status)) return { ...base, kind: "unknown" };
  if (status === 401) return { ...base, kind: "session" };
  if (status === 403) return { ...base, kind: "forbidden" };
  if (status === 429) return { ...base, kind: "rate" };
  if (status === 409) return { ...base, kind: "conflict" };
  if (status >= 500) return { ...base, kind: "server" };
  return { ...base, kind: "rejected" };
}

/** The first error the API gave for `field` (or a path below it). */
export const failureFor = (failure: FormFailure | null, field: string): FieldError | undefined =>
  failure?.fields.find((e) => e.field === field || e.field.startsWith(`${field}.`));

/**
 * One request at a time per form. `enter()` is false while another is in flight, so a double click, Enter held down or a
 * second tap cannot send twice (state alone is not enough: two events can fire before React re-renders).
 */
export function createSubmitGate() {
  let busy = false;
  return {
    enter(): boolean {
      if (busy) return false;
      busy = true;
      return true;
    },
    leave(): void {
      busy = false;
    },
    get busy(): boolean {
      return busy;
    },
  };
}
