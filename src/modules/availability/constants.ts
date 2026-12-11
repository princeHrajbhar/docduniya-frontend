/** Enums mirrored from health-backend doctor-availability. */
export const DAYS_OF_WEEK = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"] as const;
export type DayOfWeek = (typeof DAYS_OF_WEEK)[number];
export const SCHEDULE_MODES = ["in_person", "video", "audio", "chat"] as const;
export type ScheduleMode = (typeof SCHEDULE_MODES)[number];
export const SCHEDULE_STATUSES = ["active", "paused"] as const;
export const DAY_SHORT: Record<DayOfWeek, string> = { monday: "Mon", tuesday: "Tue", wednesday: "Wed", thursday: "Thu", friday: "Fri", saturday: "Sat", sunday: "Sun" };
export const LIMITS = { weeklyShifts: 50, breaksPerShift: 10, dateOverrides: 120, timeOff: 100 } as const;
/** The backend's slot range limit (MAX_SLOT_RANGE_DAYS). */
export const MAX_SLOT_RANGE_DAYS = 31;
export const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;
