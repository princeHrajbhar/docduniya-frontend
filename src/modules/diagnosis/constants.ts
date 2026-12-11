import type { BadgeTone } from "@/components/ui/Badge";

/** Enums mirrored from health-backend patient-diagnosis.model. */
export const RECORD_TYPES = ["visit", "self_reported", "external_record"] as const;
export const ORIGIN_RECORD_TYPES = ["self_reported", "external_record"] as const;
export const VISIT_TYPES = ["opd", "ipd", "emergency", "teleconsultation", "home_visit", "follow_up", "day_care"] as const;
export const SYMPTOM_SEVERITIES = ["mild", "moderate", "severe"] as const;
export const DIAGNOSIS_TYPES = ["provisional", "differential", "final"] as const;
export const DIAGNOSIS_STATUSES = ["active", "chronic", "recurring", "resolved", "ruled_out"] as const;
export const DIAGNOSIS_SEVERITIES = ["mild", "moderate", "severe", "critical"] as const;
export const MEDICATION_FORMS = ["tablet", "capsule", "syrup", "suspension", "injection", "inhaler", "drops", "ointment", "cream", "gel", "patch", "powder", "spray", "suppository", "other"] as const;
export const MEDICATION_ROUTES = ["oral", "topical", "injection", "inhalation", "sublingual", "rectal", "ophthalmic", "otic", "nasal", "other"] as const;
export const MEDICATION_TIMINGS = ["before_food", "after_food", "with_food", "empty_stomach", "bedtime", "as_needed", "any_time"] as const;
export const MEDICATION_STATUSES = ["active", "completed", "stopped", "on_hold"] as const;
export const PROCEDURE_TYPES = ["surgery", "minor_procedure", "diagnostic_procedure", "therapeutic_procedure", "dental", "other"] as const;
export const PROCEDURE_STATUSES = ["advised", "scheduled", "completed", "cancelled"] as const;
export const ANESTHESIA_TYPES = ["general", "spinal", "epidural", "regional", "local", "sedation", "none"] as const;
export const TEST_CATEGORIES = ["blood", "urine", "stool", "imaging", "xray", "ultrasound", "ct", "mri", "ecg", "echo", "biopsy", "pathology", "microbiology", "genetic", "other"] as const;
export const TEST_STATUSES = ["ordered", "sample_collected", "completed", "cancelled"] as const;
export const RESULT_FLAGS = ["normal", "low", "high", "abnormal", "critical"] as const;
export const BLOOD_SUGAR_TYPES = ["fasting", "random", "post_prandial", "hba1c"] as const;
export const ALLERGY_SEVERITIES = ["mild", "moderate", "severe", "life_threatening"] as const;
export const REFERRAL_URGENCIES = ["routine", "urgent", "emergency"] as const;
export const DOCUMENT_TYPES = ["lab_report", "imaging_report", "prescription", "discharge_summary", "operation_note", "referral_letter", "medical_certificate", "vaccination_record", "other"] as const;

export const LIMITS = { symptoms: 30, diagnoses: 30, medications: 50, procedures: 30, labTests: 50, testResults: 100, examinationSystems: 20, documents: 30, allergies: 30, referrals: 10 } as const;
export const DOCUMENT_UPLOAD = { maxBytes: 10 * 1024 * 1024, accept: "image/jpeg,image/png,image/webp,application/pdf" } as const;

/** Which side reads or writes the records. */
export type DiagnosisPerspective = "patient" | "doctor" | "admin";

export const CONDITION_TONE: Record<string, BadgeTone> = { active: "amber", chronic: "violet", recurring: "blue", resolved: "green", ruled_out: "neutral" };
export const FLAG_TONE: Record<string, BadgeTone> = { normal: "green", low: "blue", high: "amber", abnormal: "amber", critical: "red" };
export const SOURCE_LABEL: Record<string, string> = { doctor: "Doctor", patient: "Patient", admin: "Admin" };
