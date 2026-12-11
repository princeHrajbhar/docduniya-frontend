/** Enums mirrored from health-backend patientProfile.model.ts. */
export const PATIENT_SALUTATIONS = ["mr", "mrs", "ms", "miss", "dr", "master", "baby", "mx"] as const;
export const GENDERS = ["male", "female", "other", "prefer_not_to_say"] as const;
export const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-", "unknown"] as const;
export const MARITAL_STATUSES = ["single", "married", "divorced", "widowed", "separated", "other", "prefer_not_to_say"] as const;
export const EDUCATION_LEVELS = ["none", "primary", "secondary", "higher_secondary", "diploma", "graduate", "postgraduate", "doctorate", "other"] as const;
export const ALLERGY_TYPES = ["drug", "food", "environmental", "insect", "latex", "other"] as const;
export const ALLERGY_SEVERITIES = ["mild", "moderate", "severe", "life_threatening"] as const;
export const CONDITION_STATUSES = ["active", "controlled", "in_remission", "resolved"] as const;
export const MEDICATION_ROUTES = ["oral", "topical", "injection", "inhalation", "sublingual", "rectal", "ophthalmic", "otic", "nasal", "other"] as const;
export const PREGNANCY_STATUSES = ["not_pregnant", "pregnant", "postpartum", "unknown", "not_applicable"] as const;
export const SMOKING_STATUSES = ["never", "former", "current", "unknown"] as const;
export const ALCOHOL_LEVELS = ["none", "occasional", "moderate", "heavy", "former", "unknown"] as const;
export const TOBACCO_LEVELS = ["never", "former", "current", "unknown"] as const;
export const ACTIVITY_LEVELS = ["sedentary", "light", "moderate", "active", "very_active"] as const;
export const DIET_PREFERENCES = ["vegetarian", "non_vegetarian", "eggetarian", "vegan", "jain", "other"] as const;
export const CONTACT_METHODS = ["phone", "sms", "whatsapp", "email"] as const;
export const INSURANCE_COVERAGE_TYPES = ["individual", "family_floater", "group", "government", "other"] as const;
export const POLICY_HOLDER_RELATIONS = ["self", "spouse", "parent", "child", "employer", "other"] as const;

export const PHOTO_UPLOAD = { maxBytes: 5 * 1024 * 1024, accept: "image/jpeg,image/png,image/webp,image/gif,image/avif" } as const;
