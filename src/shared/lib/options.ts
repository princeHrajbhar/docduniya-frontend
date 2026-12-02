/** Choices shared by several modules. Module-specific lists live in `modules/<name>/options.ts`. */

export const GENDERS = ["male", "female", "other", "prefer_not_to_say"];
export const CONSULTATION_MODES = ["in_person", "video", "audio", "chat", "home_visit"];
/** Modes the backend can schedule and book. */
export const BOOKABLE_MODES = ["in_person", "video", "audio", "chat"];
export const DAYS_OF_WEEK = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];
export const EMPLOYMENT_TYPES = ["full_time", "part_time", "visiting", "consultant", "resident", "intern", "other"];
export const VERIFICATION_STATUSES = ["pending", "under_review", "verified", "rejected"];
export const ACCOUNT_STATUSES = ["active", "inactive", "suspended"];
