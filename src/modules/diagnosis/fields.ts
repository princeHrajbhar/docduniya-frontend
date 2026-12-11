import type { FieldDef } from "@/core/fieldDefs";
import {
  ALLERGY_SEVERITIES, ANESTHESIA_TYPES, BLOOD_SUGAR_TYPES, DIAGNOSIS_SEVERITIES, DIAGNOSIS_STATUSES, DIAGNOSIS_TYPES, DOCUMENT_TYPES, LIMITS,
  MEDICATION_FORMS, MEDICATION_ROUTES, MEDICATION_STATUSES, MEDICATION_TIMINGS, ORIGIN_RECORD_TYPES, PROCEDURE_STATUSES, PROCEDURE_TYPES,
  REFERRAL_URGENCIES, RESULT_FLAGS, SYMPTOM_SEVERITIES, TEST_CATEGORIES, TEST_STATUSES, VISIT_TYPES,
} from "./constants";

/** Where a non-platform record came from (patient / admin entries). */
export const ORIGIN_FIELDS: readonly FieldDef[] = [
  { name: "recordType", label: "Kind of record", kind: "select", required: true, options: ORIGIN_RECORD_TYPES, optionLabel: (v) => (v === "self_reported" ? "My own note" : "From another hospital / doctor") },
  { name: "visitDate", label: "When it happened", kind: "date", required: true, past: true },
  { name: "visitType", label: "Visit type", kind: "select", options: VISIT_TYPES, optionLabel: (v) => (v === "opd" ? "OPD" : v === "ipd" ? "IPD (admitted)" : v.replace(/_/g, " ").replace(/^./, (c) => c.toUpperCase())) },
  { name: "doctorName", label: "Doctor", maxLength: 200 },
  { name: "facility.name", label: "Hospital / clinic", maxLength: 200 },
  { name: "facility.city", label: "City", maxLength: 100 },
  { name: "facility.phone", label: "Facility phone", maxLength: 20 },
];

export const SUMMARY_FIELDS: readonly FieldDef[] = [
  { name: "chiefComplaint", label: "Main complaint", kind: "textarea", maxLength: 1000 },
  { name: "historyOfPresentIllness", label: "History of present illness", kind: "textarea", maxLength: 5000 },
];

export const VITAL_FIELDS: readonly FieldDef[] = [
  { name: "vitals.temperatureC", label: "Temperature (°C)", kind: "number", min: 25, max: 45, step: "0.1" },
  { name: "vitals.pulseBpm", label: "Pulse (bpm)", kind: "number", min: 20, max: 250 },
  { name: "vitals.respiratoryRate", label: "Respiratory rate", kind: "number", min: 4, max: 80 },
  { name: "vitals.spo2", label: "SpO₂ (%)", kind: "number", min: 30, max: 100 },
  { name: "vitals.systolicBp", label: "BP systolic", kind: "number", min: 50, max: 300 },
  { name: "vitals.diastolicBp", label: "BP diastolic", kind: "number", min: 20, max: 200 },
  { name: "vitals.heightCm", label: "Height (cm)", kind: "number", min: 20, max: 260 },
  { name: "vitals.weightKg", label: "Weight (kg)", kind: "number", min: 0.5, max: 400, step: "0.1" },
  { name: "vitals.bloodSugarMgDl", label: "Blood sugar (mg/dL)", kind: "number", min: 10, max: 1000 },
  { name: "vitals.bloodSugarType", label: "Blood sugar test", kind: "select", options: BLOOD_SUGAR_TYPES },
  { name: "vitals.painScore", label: "Pain (0–10)", kind: "number", min: 0, max: 10 },
  { name: "vitals.notes", label: "Vitals notes", maxLength: 500 },
];

export const EXAMINATION_FIELDS: readonly FieldDef[] = [
  { name: "examination.general", label: "General examination", kind: "textarea", maxLength: 2000 },
  { name: "examination.notes", label: "Examination notes", kind: "textarea", maxLength: 2000 },
];

export const PLAN_FIELDS: readonly FieldDef[] = [
  { name: "advice", label: "Advice", kind: "textarea", maxLength: 3000 },
  { name: "dietAdvice", label: "Diet advice", kind: "textarea", maxLength: 2000 },
  { name: "followUp.isRequired", label: "Follow-up needed", kind: "checkbox" },
  { name: "followUp.date", label: "Follow-up date", kind: "date" },
  { name: "followUp.notes", label: "Follow-up notes", maxLength: 1000, wide: true },
];

export const HOSPITALIZATION_FIELDS: readonly FieldDef[] = [
  { name: "hospitalization.admittedAt", label: "Admitted on", kind: "date", past: true },
  { name: "hospitalization.dischargedAt", label: "Discharged on", kind: "date", past: true },
  { name: "hospitalization.hospital", label: "Hospital", maxLength: 200 },
  { name: "hospitalization.ward", label: "Ward", maxLength: 100 },
  { name: "hospitalization.reason", label: "Reason", kind: "textarea", maxLength: 1000 },
  { name: "hospitalization.dischargeSummary", label: "Discharge summary", kind: "textarea", maxLength: 5000 },
];

export const PRIVATE_FIELDS: readonly FieldDef[] = [
  { name: "privateNotes", label: "Private clinical notes", kind: "textarea", maxLength: 5000, hint: "Never shown to the patient." },
];

/** Repeating sections: one FieldDef list per entry, plus limits and defaults for new rows. */
export type ListSectionKey = "symptoms" | "diagnoses" | "medications" | "procedures" | "labTests" | "allergiesNoted" | "referrals" | "examinationSystems";
export type ListSection = { key: ListSectionKey; title: string; noun: string; max: number; fields: readonly FieldDef[]; defaults?: Record<string, string | boolean>; summary: (v: Record<string, unknown>) => string };

const s = (v: unknown) => (v === undefined || v === null ? "" : String(v));

export const LIST_SECTIONS: Record<ListSectionKey, ListSection> = {
  symptoms: {
    key: "symptoms", title: "Symptoms", noun: "symptom", max: LIMITS.symptoms,
    fields: [
      { name: "name", label: "Symptom", required: true, maxLength: 200 },
      { name: "duration", label: "Duration", maxLength: 100, placeholder: "3 days" },
      { name: "severity", label: "Severity", kind: "select", options: SYMPTOM_SEVERITIES },
      { name: "since", label: "Since", kind: "date", past: true },
      { name: "notes", label: "Notes", maxLength: 500, wide: true },
    ],
    summary: (v) => [s(v.name), s(v.duration), s(v.severity)].filter(Boolean).join(" · "),
  },
  examinationSystems: {
    key: "examinationSystems", title: "System examination", noun: "system", max: LIMITS.examinationSystems,
    fields: [
      { name: "system", label: "System", required: true, maxLength: 100, placeholder: "Cardiovascular" },
      { name: "findings", label: "Findings", required: true, kind: "textarea", maxLength: 2000 },
    ],
    summary: (v) => `${s(v.system)}: ${s(v.findings)}`,
  },
  diagnoses: {
    key: "diagnoses", title: "Diagnoses", noun: "diagnosis", max: LIMITS.diagnoses,
    defaults: { type: "provisional", status: "active" },
    fields: [
      { name: "name", label: "Diagnosis", required: true, maxLength: 300 },
      { name: "icdCode", label: "ICD code", maxLength: 20, placeholder: "E11.9" },
      { name: "type", label: "Type", kind: "select", required: true, options: DIAGNOSIS_TYPES },
      { name: "status", label: "Status", kind: "select", required: true, options: DIAGNOSIS_STATUSES },
      { name: "severity", label: "Severity", kind: "select", options: DIAGNOSIS_SEVERITIES },
      { name: "onsetDate", label: "Onset", kind: "date", past: true },
      { name: "resolvedDate", label: "Resolved", kind: "date", past: true },
      { name: "notes", label: "Notes", maxLength: 1000, wide: true },
    ],
    summary: (v) => [s(v.name), v.icdCode ? `(${s(v.icdCode)})` : "", s(v.status)].filter(Boolean).join(" "),
  },
  medications: {
    key: "medications", title: "Medicines", noun: "medicine", max: LIMITS.medications,
    defaults: { status: "active", isLongTerm: false },
    fields: [
      { name: "name", label: "Medicine", required: true, maxLength: 200 },
      { name: "genericName", label: "Generic name", maxLength: 200 },
      { name: "form", label: "Form", kind: "select", options: MEDICATION_FORMS },
      { name: "strength", label: "Strength", maxLength: 100, placeholder: "500 mg" },
      { name: "dose", label: "Dose", maxLength: 100, placeholder: "1 tablet" },
      { name: "frequency", label: "Frequency", maxLength: 100, placeholder: "Twice a day" },
      { name: "route", label: "Route", kind: "select", options: MEDICATION_ROUTES },
      { name: "timing", label: "Timing", kind: "select", options: MEDICATION_TIMINGS },
      { name: "durationDays", label: "Days", kind: "number", min: 1, max: 3650 },
      { name: "status", label: "Status", kind: "select", required: true, options: MEDICATION_STATUSES },
      { name: "startDate", label: "Start", kind: "date" },
      { name: "endDate", label: "End", kind: "date" },
      { name: "isLongTerm", label: "Long-term medicine", kind: "checkbox" },
      { name: "instructions", label: "Instructions", maxLength: 500, wide: true },
      { name: "stoppedReason", label: "Why stopped", maxLength: 500, wide: true },
    ],
    summary: (v) => [s(v.name), s(v.strength), s(v.dose), s(v.frequency)].filter(Boolean).join(" · "),
  },
  procedures: {
    key: "procedures", title: "Procedures & surgeries", noun: "procedure", max: LIMITS.procedures,
    defaults: { type: "surgery", status: "completed" },
    fields: [
      { name: "name", label: "Procedure", required: true, maxLength: 300 },
      { name: "type", label: "Type", kind: "select", required: true, options: PROCEDURE_TYPES },
      { name: "status", label: "Status", kind: "select", required: true, options: PROCEDURE_STATUSES },
      { name: "performedAt", label: "Performed on", kind: "date", past: true, hint: "Required when completed." },
      { name: "scheduledFor", label: "Scheduled for", kind: "date" },
      { name: "hospital", label: "Hospital", maxLength: 200 },
      { name: "surgeon", label: "Surgeon", maxLength: 200 },
      { name: "anesthesia", label: "Anaesthesia", kind: "select", options: ANESTHESIA_TYPES },
      { name: "bodySite", label: "Body site", maxLength: 200 },
      { name: "outcome", label: "Outcome", maxLength: 1000, wide: true },
      { name: "complications", label: "Complications", maxLength: 1000, wide: true },
      { name: "notes", label: "Notes", maxLength: 1000, wide: true },
    ],
    summary: (v) => [s(v.name), s(v.status), s(v.performedAt).slice(0, 10)].filter(Boolean).join(" · "),
  },
  labTests: {
    key: "labTests", title: "Lab tests", noun: "test", max: LIMITS.labTests,
    defaults: { category: "blood", status: "ordered" },
    fields: [
      { name: "testName", label: "Test", required: true, maxLength: 200 },
      { name: "category", label: "Category", kind: "select", required: true, options: TEST_CATEGORIES },
      { name: "status", label: "Status", kind: "select", required: true, options: TEST_STATUSES },
      { name: "labName", label: "Lab", maxLength: 200 },
      { name: "orderedAt", label: "Ordered on", kind: "date", past: true },
      { name: "sampleCollectedAt", label: "Sample collected", kind: "date", past: true },
      { name: "resultAt", label: "Result on", kind: "date", past: true },
      { name: "impression", label: "Impression", kind: "textarea", maxLength: 2000 },
      { name: "notes", label: "Notes", maxLength: 1000, wide: true },
    ],
    summary: (v) => [s(v.testName), s(v.status)].filter(Boolean).join(" · "),
  },
  allergiesNoted: {
    key: "allergiesNoted", title: "Allergies noted", noun: "allergy", max: LIMITS.allergies,
    fields: [
      { name: "allergen", label: "Allergen", required: true, maxLength: 200 },
      { name: "reaction", label: "Reaction", maxLength: 300 },
      { name: "severity", label: "Severity", kind: "select", options: ALLERGY_SEVERITIES },
    ],
    summary: (v) => [s(v.allergen), s(v.reaction), s(v.severity)].filter(Boolean).join(" · "),
  },
  referrals: {
    key: "referrals", title: "Referrals", noun: "referral", max: LIMITS.referrals,
    defaults: { urgency: "routine" },
    fields: [
      { name: "toSpecialization", label: "Refer to (speciality)", required: true, maxLength: 200 },
      { name: "toDoctorName", label: "Doctor", maxLength: 200 },
      { name: "urgency", label: "Urgency", kind: "select", required: true, options: REFERRAL_URGENCIES },
      { name: "reason", label: "Reason", maxLength: 1000, wide: true },
    ],
    summary: (v) => [s(v.toSpecialization), s(v.toDoctorName), s(v.urgency)].filter(Boolean).join(" · "),
  },
};

export const RESULT_FIELDS: readonly FieldDef[] = [
  { name: "parameter", label: "Parameter", required: true, maxLength: 200 },
  { name: "value", label: "Value", required: true, maxLength: 100 },
  { name: "unit", label: "Unit", maxLength: 50 },
  { name: "referenceRange", label: "Reference range", maxLength: 100 },
  { name: "flag", label: "Flag", kind: "select", options: RESULT_FLAGS },
];

export const DOCUMENT_FIELDS: readonly FieldDef[] = [
  { name: "title", label: "Title", required: true, maxLength: 200 },
  { name: "type", label: "Type", kind: "select", required: true, options: DOCUMENT_TYPES },
  { name: "documentDate", label: "Date on the document", kind: "date", past: true },
  { name: "notes", label: "Notes", maxLength: 1000, wide: true },
];
