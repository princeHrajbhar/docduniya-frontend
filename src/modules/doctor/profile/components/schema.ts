import { z } from "zod";
import { PHONE_PATTERN, normalisePhone } from "@/core/forms";
import { CONSULTATION_MODES, DOCTOR_SALUTATIONS, GENDERS, SYSTEMS_OF_MEDICINE } from "../../constants";

const optionalText = (max: number) => z.string().trim().max(max, `Max ${max} characters`);
const thisYear = new Date().getFullYear();

export const phoneField = z
  .string()
  .trim()
  .transform(normalisePhone)
  .refine((v) => PHONE_PATTERN.test(v), "Enter a valid phone number (7–15 digits, optional +)");

const optionalPhone = z
  .string()
  .trim()
  .transform(normalisePhone)
  .refine((v) => v === "" || PHONE_PATTERN.test(v), "Enter a valid phone number");

/** Must be 18+ (backend rule for doctors). */
const dob = z.string().refine((v) => {
  if (!v) return true;
  const d = new Date(v);
  const latest = new Date();
  latest.setFullYear(latest.getFullYear() - 18);
  return !Number.isNaN(d.getTime()) && d <= latest;
}, "You must be at least 18 years old");

export const basicInfoSchema = z.object({
  salutation: z.union([z.enum(DOCTOR_SALUTATIONS), z.literal("")]),
  firstName: z.string().trim().min(1, "First name is required").max(100),
  middleName: optionalText(100),
  lastName: optionalText(100),
  gender: z.enum(GENDERS, { error: "Choose a gender" }),
  dateOfBirth: dob,
  phone: phoneField,
  alternatePhone: optionalPhone,
  email: z.union([z.email("Enter a valid email"), z.literal("")]),
  headline: optionalText(200),
  bio: optionalText(3000),
  languagesSpoken: optionalText(1000),
});
export type BasicInfoValues = z.input<typeof basicInfoSchema>;

export const practiceSchema = z.object({
  primarySpecialization: z.string().trim().min(1, "Primary specialisation is required").max(200),
  additionalSpecializations: optionalText(2000),
  systemOfMedicine: z.union([z.enum(SYSTEMS_OF_MEDICINE), z.literal("")]),
  practiceStartYear: z.string().refine((v) => v === "" || (/^\d{4}$/.test(v) && +v >= 1900 && +v <= thisYear), `A year between 1900 and ${thisYear}`),
  consultationModes: z.array(z.enum(CONSULTATION_MODES)),
  averageConsultationMinutes: z.string().refine((v) => v === "" || (/^\d+$/.test(v) && +v >= 5 && +v <= 240), "Between 5 and 240 minutes"),
  isAcceptingNewPatients: z.boolean(),
  isProfilePublic: z.boolean(),
});
export type PracticeValues = z.input<typeof practiceSchema>;

export const createProfileSchema = z.object({
  salutation: z.union([z.enum(DOCTOR_SALUTATIONS), z.literal("")]),
  firstName: z.string().trim().min(1, "First name is required").max(100),
  lastName: optionalText(100),
  gender: z.enum(GENDERS, { error: "Choose a gender" }),
  phone: phoneField,
  primarySpecialization: z.string().trim().min(1, "Primary specialisation is required").max(200),
});
export type CreateProfileValues = z.input<typeof createProfileSchema>;
