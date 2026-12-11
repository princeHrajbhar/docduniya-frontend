import type { BadgeTone } from "@/components/ui/Badge";

/** Enums mirrored from health-backend organization.model. */
export const ORGANIZATION_TYPES = [
  "hospital", "multi_speciality_hospital", "clinic", "polyclinic", "nursing_home", "diagnostic_centre", "dental_clinic",
  "eye_hospital", "maternity_home", "rehabilitation_centre", "ayush_centre", "telemedicine_provider", "other",
] as const;
export const OWNERSHIP_TYPES = ["private", "government", "trust", "ngo", "corporate", "partnership", "other"] as const;
export const ORGANIZATION_STATUSES = ["active", "inactive", "suspended"] as const;
export const VERIFICATION_STATUSES = ["pending", "under_review", "verified", "rejected"] as const;
export const ACCREDITATION_BODIES = ["NABH", "NABL", "JCI", "ISO", "other"] as const;
export const ASSET_SLOTS = ["logo", "cover-photo", "registration-certificate"] as const;
export type AssetSlot = (typeof ASSET_SLOTS)[number];
export const LIMITS = { photos: 20, specialties: 50, services: 100, facilities: 50, departments: 50, operatingHours: 50, accreditations: 20, languages: 15 } as const;
/** A doctor can own at most this many organizations. */
export const MAX_ORGANIZATIONS_PER_OWNER = 10;

export const IMAGE_UPLOAD = { maxBytes: 5 * 1024 * 1024, accept: "image/jpeg,image/png,image/webp" } as const;
export const DOCUMENT_UPLOAD = { maxBytes: 10 * 1024 * 1024, accept: "image/jpeg,image/png,image/webp,application/pdf" } as const;

export const VERIFICATION_TONE: Record<string, BadgeTone> = { pending: "amber", under_review: "blue", verified: "green", rejected: "red" };
export const STATUS_TONE: Record<string, BadgeTone> = { active: "green", inactive: "neutral", suspended: "red" };

/** Which organization endpoints the caller uses: their own (/mine) or every one (/admin). */
export type OrganizationScope = "mine" | "admin";
