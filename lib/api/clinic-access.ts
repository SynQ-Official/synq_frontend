import { api } from "./client";

/** The public /clinic-access form: a clinic or clinician asks the SynQ team for access. The API revalidates everything. */
export type ClinicAccessInput = {
  fullName: string;
  email: string;
  clinicName: string;
  country: "" | "AE" | "TN";
  phone: string;
  message: string;
};

export type ClinicAccessField = keyof ClinicAccessInput;
export type ClinicAccessCheckedField = Exclude<ClinicAccessField, "message">;

/** Same limits as the API's DTO. */
export const CLINIC_ACCESS_MAX = { fullName: 120, email: 254, clinicName: 160, phone: 24, message: 1000 } as const;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^\+?[0-9 ().-]{6,23}$/;

/** The fields to correct before sending, in the order the form shows them. */
export function invalidClinicAccessFields(input: ClinicAccessInput): ClinicAccessCheckedField[] {
  const checks: [ClinicAccessCheckedField, boolean][] = [
    ["fullName", input.fullName.trim().length >= 2],
    ["email", EMAIL_RE.test(input.email.trim())],
    ["clinicName", input.clinicName.trim().length >= 2],
    ["phone", !input.phone.trim() || PHONE_RE.test(input.phone.trim())],
    ["country", input.country !== ""],
  ];
  return checks.filter(([, ok]) => !ok).map(([field]) => field);
}

export const clinicAccessApi = {
  send: (input: ClinicAccessInput, language: "EN" | "AR") =>
    api.post<{ received: boolean }>("/clinic-access-requests", { ...input, language }, { auth: false }),
};
