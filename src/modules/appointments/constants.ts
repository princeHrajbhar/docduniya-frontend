import type { BadgeTone } from "@/components/ui/Badge";

/** Enums and rules mirrored from health-backend appointment.model / appointment.types. */
export const APPOINTMENT_STATUSES = ["held", "confirmed", "checked_in", "in_progress", "completed", "cancelled", "no_show", "expired"] as const;
export type AppointmentStatus = (typeof APPOINTMENT_STATUSES)[number];
export const APPOINTMENT_TYPES = ["new_consultation", "follow_up", "routine_checkup", "second_opinion", "report_review", "procedure", "vaccination", "emergency"] as const;
export const BOOKING_MODES = ["in_person", "video", "audio", "chat"] as const;
export const ONLINE_MODES: readonly string[] = ["video", "audio", "chat"];
export const STATUS_ACTIONS = ["check-in", "start", "complete", "no-show"] as const;
export type StatusAction = (typeof STATUS_ACTIONS)[number];
export const ADMIN_BOOKING_SOURCES = ["admin", "front_desk", "phone", "walk_in"] as const;

/** Which side of the appointment the caller acts as. Decides the endpoint and what they may do. */
export type Perspective = "patient" | "doctor" | "organization" | "admin";

export const BOOKING_RULES = { HOLD_MINUTES: 10, MAX_RESCHEDULES: 3 } as const;

/** CANCEL_CATEGORIES_BY_ROLE in the backend. */
export const CANCEL_CATEGORIES: Record<Perspective, readonly string[]> = {
  patient: ["patient_request", "rescheduled_elsewhere", "other"],
  doctor: ["doctor_unavailable", "emergency", "other"],
  organization: ["clinic_closed", "doctor_unavailable", "emergency", "duplicate_booking", "other"],
  admin: ["patient_request", "doctor_unavailable", "clinic_closed", "emergency", "duplicate_booking", "no_confirmation", "rescheduled_elsewhere", "other"],
};

export type NoteField = "patientInstructions" | "doctorNotes" | "internalNotes";
/** Notes each side may edit (NOTE_FIELDS in the backend). Patients edit none. */
export const NOTE_FIELDS: Record<Perspective, readonly NoteField[]> = {
  patient: [],
  doctor: ["patientInstructions", "doctorNotes"],
  organization: ["patientInstructions", "internalNotes"],
  admin: ["patientInstructions", "doctorNotes", "internalNotes"],
};
export const NOTE_META: Record<NoteField, { label: string; hint: string; max: number }> = {
  patientInstructions: { label: "Instructions for the patient", hint: "Visible to the patient, e.g. fasting or what to bring.", max: 2000 },
  doctorNotes: { label: "Doctor's private notes", hint: "Only the doctor and administrators see these.", max: 5000 },
  internalNotes: { label: "Front-desk notes", hint: "Clinic staff and administrators only.", max: 2000 },
};

export const APPOINTMENT_TONE: Record<AppointmentStatus, BadgeTone> = {
  held: "amber",
  confirmed: "blue",
  checked_in: "violet",
  in_progress: "teal",
  completed: "green",
  cancelled: "red",
  no_show: "neutral",
  expired: "neutral",
};

export const ACTION_LABEL: Record<StatusAction, string> = {
  "check-in": "Check in",
  start: "Start consultation",
  complete: "Complete",
  "no-show": "Mark no-show",
};

export const MODE_ICON: Record<string, string> = { in_person: "🏥", video: "🎥", audio: "📞", chat: "💬", home_visit: "🏠" };
