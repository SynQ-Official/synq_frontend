import { parsePhoneNumberFromString } from "libphonenumber-js/max";
import { api } from "./client";

/** The public /clinic-access form: a clinic or clinician asks the SynQ team for access. The API revalidates everything. */
export type ClinicAccessInput = {
  fullName: string;
  email: string;
  clinicName: string;
  country: "" | "TN";
  phone: string;
  message: string;
};

export type ClinicAccessField = keyof ClinicAccessInput;
export type ClinicAccessCheckedField = Exclude<ClinicAccessField, "message">;

/** Same limits as the API's DTO. */
export const CLINIC_ACCESS_MAX = { fullName: 120, email: 254, clinicName: 160, phone: 24, message: 1000 } as const;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** A real number of its numbering plan: international, or national for the form's own country (Tunisia). */
export function isClinicPhone(phone: string, country: ClinicAccessInput["country"]): boolean {
  return !!parsePhoneNumberFromString(phone.trim(), country || "TN")?.isValid();
}

/** The fields to correct before sending, in the order the form shows them. */
export function invalidClinicAccessFields(input: ClinicAccessInput): ClinicAccessCheckedField[] {
  const checks: [ClinicAccessCheckedField, boolean][] = [
    ["fullName", input.fullName.trim().length >= 2],
    ["email", EMAIL_RE.test(input.email.trim())],
    ["clinicName", input.clinicName.trim().length >= 2],
    ["phone", !input.phone.trim() || isClinicPhone(input.phone, input.country)],
    ["country", input.country !== ""],
  ];
  return checks.filter(([, ok]) => !ok).map(([field]) => field);
}

export const clinicAccessApi = {
  send: (input: ClinicAccessInput, language: "EN" | "AR") =>
    api.post<{ received: boolean }>(
      "/clinic-access-requests",
      // phoneCountry reads a number typed without its prefix; the API ignores it for a +number.
      { ...input, ...(input.phone.trim() && input.country ? { phoneCountry: input.country } : {}), language },
      { auth: false },
    ),
};
