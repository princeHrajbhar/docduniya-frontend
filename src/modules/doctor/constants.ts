import { salutationLabel } from "@/core/format";
import type { BadgeTone } from "@/components/ui/Badge";

/** Enums mirrored from health-backend doctor-profile / appointment models. */
export const DOCTOR_SALUTATIONS = ["dr", "prof", "mr", "mrs", "ms", "mx"] as const;
export const GENDERS = ["male", "female", "other", "prefer_not_to_say"] as const;
export const SYSTEMS_OF_MEDICINE = ["allopathy", "dentistry", "ayurveda", "homeopathy", "unani", "siddha", "naturopathy", "physiotherapy", "other"] as const;
export const CONSULTATION_MODES = ["in_person", "video", "audio", "chat", "home_visit"] as const;
export const QUALIFICATION_LEVELS = ["bachelor", "diploma", "master", "super_speciality", "fellowship", "doctorate", "certificate", "other"] as const;
export const REGISTRATION_TYPES = ["permanent", "provisional", "temporary"] as const;
export const VERIFICATION_STATUSES = ["pending", "under_review", "verified", "rejected"] as const;

export { options } from "@/core/options";

export const SALUTATION_LABEL = salutationLabel;

export const VERIFICATION_TONE: Record<string, BadgeTone> = { pending: "amber", under_review: "blue", verified: "green", rejected: "red" };
