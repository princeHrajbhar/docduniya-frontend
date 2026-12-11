import { humanize, salutationLabel } from "@/core/format";
import type { FieldDef } from "@/core/fieldDefs";
import {
  ACTIVITY_LEVELS, ALCOHOL_LEVELS, ALLERGY_SEVERITIES, ALLERGY_TYPES, BLOOD_GROUPS, CONDITION_STATUSES, CONTACT_METHODS,
  DIET_PREFERENCES, EDUCATION_LEVELS, GENDERS, INSURANCE_COVERAGE_TYPES, MARITAL_STATUSES, MEDICATION_ROUTES,
  PATIENT_SALUTATIONS, POLICY_HOLDER_RELATIONS, PREGNANCY_STATUSES, SMOKING_STATUSES, TOBACCO_LEVELS,
} from "./constants";

/* ---------------------------------------------------------------------------
 * Single-object sections
 * ------------------------------------------------------------------------- */

export const PERSONAL_FIELDS: FieldDef[] = [
  { name: "salutation", label: "Title", kind: "select", options: PATIENT_SALUTATIONS, optionLabel: salutationLabel },
  { name: "firstName", label: "First name", required: true, maxLength: 100 },
  { name: "middleName", label: "Middle name", maxLength: 100 },
  { name: "lastName", label: "Last name", maxLength: 100 },
  { name: "gender", label: "Gender", kind: "select", options: GENDERS, required: true },
  { name: "dateOfBirth", label: "Date of birth", kind: "date", required: true, past: true },
  { name: "maritalStatus", label: "Marital status", kind: "select", options: MARITAL_STATUSES },
  { name: "occupation", label: "Occupation", maxLength: 200 },
  { name: "educationLevel", label: "Education", kind: "select", options: EDUCATION_LEVELS },
  { name: "nationality", label: "Nationality", maxLength: 100 },
  { name: "preferredLanguage", label: "Preferred language", maxLength: 50 },
];

export const CONTACT_FIELDS: FieldDef[] = [
  { name: "phone", label: "Mobile number", kind: "tel", required: true },
  { name: "alternatePhone", label: "Alternate number", kind: "tel" },
  { name: "whatsappNumber", label: "WhatsApp number", kind: "tel" },
  { name: "email", label: "Email", kind: "email", maxLength: 254 },
  { name: "address.line1", label: "Address line 1", maxLength: 200, wide: true },
  { name: "address.line2", label: "Address line 2", maxLength: 200, wide: true },
  { name: "address.landmark", label: "Landmark", maxLength: 200 },
  { name: "address.city", label: "City", maxLength: 100 },
  { name: "address.district", label: "District", maxLength: 100 },
  { name: "address.state", label: "State", maxLength: 100 },
  { name: "address.postalCode", label: "PIN / postal code", maxLength: 10 },
  { name: "address.country", label: "Country", maxLength: 100 },
];
/** Required together, if any address field is filled (backend addressSchema). */
export const ADDRESS_REQUIRED = ["address.line1", "address.city", "address.state", "address.postalCode", "address.country"];
export const POSTAL_CODE = /^[A-Za-z0-9][A-Za-z0-9 -]{2,9}$/;

export const HEALTH_FIELDS: FieldDef[] = [
  { name: "bloodGroup", label: "Blood group", kind: "select", options: BLOOD_GROUPS },
  { name: "heightCm", label: "Height (cm)", kind: "number", min: 20, max: 300, step: "0.1" },
  { name: "weightKg", label: "Weight (kg)", kind: "number", min: 0.5, max: 700, step: "0.1" },
  { name: "pregnancyStatus", label: "Pregnancy status", kind: "select", options: PREGNANCY_STATUSES },
  { name: "abha.number", label: "ABHA number", maxLength: 17, placeholder: "14 digits", hint: "Ayushman Bharat Health Account" },
  { name: "abha.address", label: "ABHA address", maxLength: 71, placeholder: "name@abdm" },
  { name: "isOrganDonor", label: "I'm a registered organ donor", kind: "checkbox", wide: true },
];

export const LIFESTYLE_FIELDS: FieldDef[] = [
  { name: "lifestyle.smokingStatus", label: "Smoking", kind: "select", options: SMOKING_STATUSES },
  { name: "lifestyle.alcoholConsumption", label: "Alcohol", kind: "select", options: ALCOHOL_LEVELS },
  { name: "lifestyle.tobaccoUse", label: "Tobacco", kind: "select", options: TOBACCO_LEVELS },
  { name: "lifestyle.physicalActivityLevel", label: "Physical activity", kind: "select", options: ACTIVITY_LEVELS },
  { name: "lifestyle.dietPreference", label: "Diet", kind: "select", options: DIET_PREFERENCES },
  { name: "lifestyle.sleepHoursPerDay", label: "Sleep (hours a day)", kind: "number", min: 0, max: 24, step: "0.5" },
];

export const PREFERENCE_FIELDS: FieldDef[] = [
  { name: "preferredContactMethod", label: "Preferred contact method", kind: "select", options: CONTACT_METHODS, wide: true },
  { name: "communicationPreferences.email", label: "Email updates", kind: "checkbox" },
  { name: "communicationPreferences.sms", label: "SMS updates", kind: "checkbox" },
  { name: "communicationPreferences.whatsapp", label: "WhatsApp updates", kind: "checkbox" },
  { name: "communicationPreferences.phoneCall", label: "Phone calls", kind: "checkbox" },
  { name: "consent.dataSharingWithDoctors", label: "Share my health profile with doctors I book", kind: "checkbox", wide: true, hint: "Lets your doctor see allergies, conditions and medications before the visit." },
  { name: "consent.marketingCommunications", label: "Send me health tips and offers", kind: "checkbox", wide: true },
];

/* ---------------------------------------------------------------------------
 * List sections
 * ------------------------------------------------------------------------- */

export type ListConfig = {
  key: "allergies" | "chronicConditions" | "currentMedications" | "emergencyContacts" | "insurancePolicies";
  title: string;
  description: string;
  noun: string;
  icon: string;
  max: number;
  fields: FieldDef[];
  /** Only one entry may be primary. */
  hasPrimary?: boolean;
  summary: (e: Record<string, unknown>) => { title: string; detail: string; tone?: "red" | "amber" };
};

const s = (v: unknown) => (v === undefined || v === null ? "" : String(v));
const h = (v: unknown) => (v ? humanize(String(v)) : "");
const join = (...parts: unknown[]) => parts.map(s).filter(Boolean).join(" · ");

export const LIST_SECTIONS: ListConfig[] = [
  {
    key: "allergies",
    title: "Allergies",
    description: "Medicines, foods or other things you react to.",
    noun: "allergy",
    icon: "⚠️",
    max: 50,
    fields: [
      { name: "allergen", label: "Allergen", required: true, maxLength: 200, placeholder: "e.g. Penicillin" },
      { name: "type", label: "Type", kind: "select", options: ALLERGY_TYPES, required: true },
      { name: "severity", label: "Severity", kind: "select", options: ALLERGY_SEVERITIES, required: true },
      { name: "notedOn", label: "Noticed on", kind: "date", past: true },
      { name: "reaction", label: "Reaction", maxLength: 500, wide: true, placeholder: "e.g. Rash, swelling" },
      { name: "notes", label: "Notes", kind: "textarea", maxLength: 1000 },
    ],
    summary: (e) => ({ title: s(e.allergen), detail: join(h(e.type), h(e.severity), e.reaction), tone: e.severity === "severe" || e.severity === "life_threatening" ? "red" : undefined }),
  },
  {
    key: "chronicConditions",
    title: "Long-term conditions",
    description: "Ongoing or past conditions like diabetes or asthma.",
    noun: "condition",
    icon: "🩺",
    max: 50,
    fields: [
      { name: "name", label: "Condition", required: true, maxLength: 200 },
      { name: "status", label: "Status", kind: "select", options: CONDITION_STATUSES, required: true },
      { name: "diagnosedOn", label: "Diagnosed on", kind: "date", past: true },
      { name: "notes", label: "Notes", kind: "textarea", maxLength: 1000 },
    ],
    summary: (e) => ({ title: s(e.name), detail: join(h(e.status), e.diagnosedOn ? `since ${s(e.diagnosedOn).slice(0, 4)}` : "") }),
  },
  {
    key: "currentMedications",
    title: "Current medications",
    description: "Anything you take regularly, including supplements.",
    noun: "medication",
    icon: "💊",
    max: 50,
    fields: [
      { name: "name", label: "Medicine", required: true, maxLength: 200 },
      { name: "dosage", label: "Dosage", maxLength: 100, placeholder: "e.g. 500 mg" },
      { name: "frequency", label: "How often", maxLength: 100, placeholder: "e.g. Twice a day" },
      { name: "route", label: "Taken as", kind: "select", options: MEDICATION_ROUTES },
      { name: "startDate", label: "Started", kind: "date" },
      { name: "endDate", label: "Ends", kind: "date" },
      { name: "prescribedBy", label: "Prescribed by", maxLength: 200 },
      { name: "reason", label: "For", maxLength: 500 },
      { name: "notes", label: "Notes", kind: "textarea", maxLength: 1000 },
    ],
    summary: (e) => ({ title: s(e.name), detail: join(e.dosage, e.frequency, e.reason) }),
  },
  {
    key: "emergencyContacts",
    title: "Emergency contacts",
    description: "Who we should call if something happens. Up to 5.",
    noun: "contact",
    icon: "📞",
    max: 5,
    hasPrimary: true,
    fields: [
      { name: "name", label: "Name", required: true, maxLength: 200 },
      { name: "relationship", label: "Relationship", required: true, maxLength: 100, placeholder: "e.g. Spouse" },
      { name: "phone", label: "Phone", kind: "tel", required: true },
      { name: "alternatePhone", label: "Alternate phone", kind: "tel" },
      { name: "email", label: "Email", kind: "email", maxLength: 254 },
      { name: "isPrimary", label: "Primary contact", kind: "checkbox" },
    ],
    summary: (e) => ({ title: s(e.name), detail: join(e.relationship, e.phone, e.isPrimary ? "Primary" : "") }),
  },
  {
    key: "insurancePolicies",
    title: "Health insurance",
    description: "Policies to use for cashless treatment. Up to 5.",
    noun: "policy",
    icon: "🛡️",
    max: 5,
    hasPrimary: true,
    fields: [
      { name: "providerName", label: "Insurer", required: true, maxLength: 200 },
      { name: "policyNumber", label: "Policy number", required: true, maxLength: 100 },
      { name: "planName", label: "Plan", maxLength: 200 },
      { name: "coverageType", label: "Coverage", kind: "select", options: INSURANCE_COVERAGE_TYPES },
      { name: "policyHolderName", label: "Policy holder", maxLength: 200 },
      { name: "relationshipToHolder", label: "Your relationship to holder", kind: "select", options: POLICY_HOLDER_RELATIONS },
      { name: "sumInsured", label: "Sum insured", kind: "number", min: 0 },
      { name: "validFrom", label: "Valid from", kind: "date" },
      { name: "validUntil", label: "Valid until", kind: "date" },
      { name: "isPrimary", label: "Primary policy", kind: "checkbox" },
    ],
    summary: (e) => ({ title: join(e.providerName, e.planName), detail: join(e.policyNumber, e.validUntil ? `until ${s(e.validUntil).slice(0, 10)}` : "", e.isPrimary ? "Primary" : "") }),
  },
];
