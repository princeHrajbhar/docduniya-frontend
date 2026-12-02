import type { Address } from "@/shared/types/common";

export type AppointmentSide = "patient" | "doctor" | "organization" | "admin";

export type AppointmentActions = { canCancel: boolean; canReschedule: boolean; statusActions: string[] };

export type AppointmentSummary = {
  id: string;
  appointmentNumber: string;
  status: string;
  scheduledStart: string;
  timezone: string;
  tokenNumber: number | null;
  consultationMode: string;
  doctor: { id: string; displayName?: string; primarySpecialization?: string };
  patient: { id: string; fullName?: string; phone?: string; ageYears?: number };
  organization: { id: string; name?: string; city?: string } | null;
  availabilityIssue: { reason: string } | null;
  reasonForVisit: string | null;
};

export type Appointment = {
  id: string;
  appointmentNumber: string;
  status: string;
  scheduledStart: string;
  timezone: string;
  tokenNumber?: number;
  consultationMode: string;
  appointmentType: string;
  doctorId: string;
  patientId: string;
  organizationId?: string;
  doctorSnapshot: { displayName: string; primarySpecialization: string };
  patientSnapshot: { fullName: string; phone: string; ageYears?: number; gender?: string };
  locationSnapshot?: { name: string; address?: Address; phone?: string };
  reasonForVisit?: string;
  symptoms?: string[];
  patientInstructions?: string;
  doctorNotes?: string;
  internalNotes?: string;
  teleconsultation?: { joinUrl?: string };
  availabilityIssue?: { reason: string };
  cancellation?: { reason?: string; category: string };
  actions: AppointmentActions;
};

export type SearchedDoctor = {
  id: string;
  displayName: string;
  primarySpecialization: string;
  yearsOfExperience: number | null;
  averageRating: number;
  totalReviews: number;
  consultationFee: { mode: string; amount: number } | null;
  nextAvailableSlot: { start: string; timezone: string } | null;
  organizations: Array<{ id: string; name: string; city?: string }>;
};

export type Slot = { start: string; startTime: string; timezone: string; organizationId: string; consultationModes: string[]; remaining: number };

export type Slots = {
  totalSlots: number;
  days: Array<{ date: string; slots: Slot[] }>;
  organizations: Array<{ id: string; name: string; address?: Address }>;
};
