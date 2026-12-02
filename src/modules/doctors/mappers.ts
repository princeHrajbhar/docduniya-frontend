/** Doctor form values -> the bodies the backend's strict validators accept. */
import { address, list, numbers, pick } from "@/shared/lib/forms";
import type { DoctorProfile, Qualification, Registration } from "./types";

export function personalBody(form: FormData, clearable: boolean) {
  const home = address(form);
  return {
    ...pick(form, ["firstName", "gender", "phone"]),
    ...pick(form, ["salutation", "middleName", "lastName", "dateOfBirth", "alternatePhone", "email", "headline", "bio"], clearable),
    ...(form.has("languagesSpoken") ? { languagesSpoken: list(form, "languagesSpoken") } : {}),
    ...(home ? { address: home } : {}),
  };
}

/** `current` keeps the fees of other consultation modes: the backend replaces the whole list. */
export function professionalBody(form: FormData, clearable: boolean, current?: DoctorProfile) {
  const modes = form.getAll("consultationModes").map(String);
  const fee = String(form.get("inPersonFee") ?? "").trim();
  const otherFees = (current?.consultationFees ?? []).filter((f) => f.mode !== "in_person");
  return {
    ...pick(form, ["primarySpecialization", "systemOfMedicine"]),
    ...numbers(form, ["practiceStartYear", "averageConsultationMinutes"], clearable),
    ...(form.has("additionalSpecializations") ? { additionalSpecializations: list(form, "additionalSpecializations") } : {}),
    ...(form.has("servicesOffered") ? { servicesOffered: list(form, "servicesOffered") } : {}),
    ...(modes.length ? { consultationModes: modes } : {}),
    ...(fee ? { consultationFees: [...otherFees, { mode: "in_person", amount: Number(fee) }] } : {}),
  };
}

export const registrationBody = (form: FormData) => ({
  ...pick(form, ["council", "registrationNumber", "registrationType", "state"]),
  ...numbers(form, ["registrationYear"]),
});

export const qualificationBody = (form: FormData) => ({
  ...pick(form, ["degree", "level", "institution", "university", "specialization"]),
  ...numbers(form, ["yearOfCompletion"]),
});

export function agreementsBody(form: FormData) {
  const accepted = Object.fromEntries(
    ["acceptTerms", "acceptPrivacyPolicy", "acceptTelemedicineGuidelines"].filter((key) => form.get(key) === "on").map((key) => [key, true]),
  );
  return Object.keys(accepted).length ? { agreements: accepted } : {};
}

/** The body of the two registration steps together. */
export const newDoctorBody = (form: FormData) => ({
  ...personalBody(form, false),
  ...professionalBody(form, false),
  registrations: [{ ...registrationBody(form), isPrimary: true }],
  qualifications: [qualificationBody(form)],
  ...agreementsBody(form),
});

function editable<T extends object>(entry: T, keys: Array<keyof T & string>) {
  return Object.fromEntries(keys.filter((key) => entry[key] !== undefined && entry[key] !== null).map((key) => [key, entry[key]]));
}

/** Existing list entries are sent back with only their editable fields. */
export const keepRegistration = (r: Registration) =>
  editable(r, ["_id", "council", "registrationNumber", "registrationType", "registrationYear", "issuedOn", "state", "validUntil", "isPrimary"]);
export const keepQualification = (q: Qualification) =>
  editable(q, ["_id", "degree", "level", "specialization", "institution", "university", "country", "yearOfCompletion"]);
