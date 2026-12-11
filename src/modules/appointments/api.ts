import { baseApi } from "@/core/api/baseApi";
import { cleanParams, toPagination, type ApiEnvelope, type Paginated, type Pagination } from "@/core/api/types";
import type { AppointmentStatus, NoteField, Perspective, StatusAction } from "./constants";

export type AppointmentSummary = {
  id: string;
  appointmentNumber: string;
  status: AppointmentStatus;
  scheduledStart: string;
  scheduledEnd: string;
  localDate: string;
  timezone: string;
  tokenNumber: number | null;
  consultationMode: string;
  appointmentType: string;
  doctor: { id: string; displayName?: string; primarySpecialization?: string };
  patient: { id: string; fullName?: string; phone?: string; ageYears?: number };
  organization: { id: string; name?: string; city?: string } | null;
  availabilityIssue: { reason?: string; detectedAt?: string } | null;
  expiresAt: string | null;
  reasonForVisit: string | null;
  createdAt: string;
};

export type AppointmentActions = { canConfirm: boolean; canCancel: boolean; canReschedule: boolean; statusActions: StatusAction[] };

export type AppointmentDetail = {
  id: string;
  appointmentNumber: string;
  status: AppointmentStatus;
  scheduledStart: string;
  scheduledEnd: string;
  localDate: string;
  timezone: string;
  tokenNumber?: number;
  consultationMode: string;
  appointmentType: string;
  doctorId: string;
  patientId: string;
  organizationId?: string;
  durationMinutes: number;
  priority?: string;
  bookingSource?: string;
  doctorSnapshot: { displayName: string; primarySpecialization: string; qualifications?: string };
  patientSnapshot: { fullName: string; gender?: string; ageYears?: number; phone: string; email?: string };
  locationSnapshot?: { name?: string; phone?: string; address?: { line1?: string; line2?: string; city?: string; state?: string; postalCode?: string } };
  teleconsultation?: { provider?: string; joinUrl?: string; hostUrl?: string; passcode?: string };
  reasonForVisit?: string;
  symptoms: string[];
  symptomsSince?: string;
  patientNotes?: string;
  patientInstructions?: string;
  doctorNotes?: string;
  internalNotes?: string;
  rescheduleCount?: number;
  availabilityIssue?: { reason?: string; detectedAt?: string };
  cancellation?: { category: string; reason?: string; cancelledByRole?: string; cancelledAt?: string; isLateCancellation?: boolean };
  followUp?: { isRecommended: boolean; recommendedDate?: string; notes?: string };
  parentAppointmentId?: string;
  statusHistory: { from?: string; to: string; changedByRole?: string; reason?: string; changedAt: string }[];
  holdSecondsLeft?: number;
  expiresAt?: string;
  actions: AppointmentActions;
  createdAt: string;
};

export type AppointmentListParams = {
  page?: number;
  limit?: number;
  status?: string;
  when?: "upcoming" | "past" | "all";
  date?: string;
  from?: string;
  to?: string;
  doctorId?: string;
  organizationId?: string;
  patientId?: string;
  needsAttention?: "true";
  search?: string;
};

export type FollowUpInput = { isRecommended: boolean; recommendedDate?: string; notes?: string };
export type NotesInput = Partial<Record<NoteField, string | null>>;

/** What the patient tells the doctor before the visit (bookingSchema intake fields). */
export type IntakeInput = {
  appointmentType?: string;
  reasonForVisit?: string;
  symptoms?: string[];
  symptomsSince?: string;
  patientNotes?: string;
  teleconsultationConsent?: true;
  recordsSharingConsent?: true;
};
export type BookingInput = IntakeInput & {
  doctorId: string;
  start: string;
  organizationId?: string;
  consultationMode?: string;
  parentAppointmentId?: string;
  idempotencyKey?: string;
};
export type AdminBookingInput = BookingInput & { patientId: string; bookingSource?: string };

export type SuggestedSlot = { start: string; end: string; date: string; startTime: string; timezone: string; organizationId?: string };

export type DoctorSearchResult = {
  id: string;
  displayName: string;
  primarySpecialization: string;
  additionalSpecializations: string[];
  yearsOfExperience: number | null;
  languagesSpoken: string[];
  averageRating: number;
  totalReviews: number;
  consultationFee: { mode: string; amount: number; currency: string } | null;
  profilePhotoUrl: string | null;
  nextAvailableSlot: { start: string; end: string; date: string; startTime: string; timezone: string; organizationId: string; consultationModes: string[] } | null;
  freeSlotsInRange: number;
  organizations: { id: string; name: string; city?: string }[];
};
export type DoctorSearchParams = { page?: number; limit?: number; specialization?: string; city?: string; organizationId?: string; mode?: string; date?: string; availableOnly?: "true" | "false" };

/** Endpoint root for each side of an appointment. */
const BASE: Record<Perspective, string> = {
  patient: "/doctor/appointments/mine",
  doctor: "/doctor/appointments/doctor",
  organization: "/doctor/appointments/organization",
  admin: "/doctor/appointments/admin",
};
const item = (perspective: Perspective, id: string) => `${BASE[perspective]}/${encodeURIComponent(id)}`;
const listTag = { type: "Appointment" as const, id: "LIST" };
const changed = (id: string) => [listTag, { type: "Appointment" as const, id }, "Slots" as const];
type ListResponse<T> = { data: T[]; pagination: Partial<Pagination> };

/**
 * Appointments (health-backend /api/doctor/appointments). One set of endpoints serves every side;
 * `perspective` picks the route, and the backend decides what that side may see and do.
 */
export const appointmentsApi = baseApi.injectEndpoints({
  // Dev hot reload re-runs this file; let the new definitions replace the old ones.
  overrideExisting: process.env.NODE_ENV === "development",
  endpoints: (build) => ({
    appointments: build.query<Paginated<AppointmentSummary>, { perspective: Perspective; params: AppointmentListParams }>({
      query: ({ perspective, params }) => ({ url: BASE[perspective], params: cleanParams(params) }),
      transformResponse: (res: ListResponse<AppointmentSummary>, _m, arg) => ({ items: res.data, pagination: toPagination(res.pagination, arg.params.limit ?? 20) }),
      providesTags: (r) => [listTag, ...(r?.items.map((a) => ({ type: "Appointment" as const, id: a.id })) ?? [])],
    }),
    appointment: build.query<AppointmentDetail, { perspective: Perspective; id: string }>({
      query: ({ perspective, id }) => item(perspective, id),
      transformResponse: (res: ApiEnvelope<AppointmentDetail>) => res.data,
      providesTags: (_r, _e, { id }) => [{ type: "Appointment", id }],
    }),
    appointmentTransition: build.mutation<AppointmentDetail, { perspective: Perspective; id: string; action: StatusAction; followUp?: FollowUpInput }>({
      query: ({ perspective, id, action, followUp }) => ({ url: `${item(perspective, id)}/${action}`, method: "POST", body: followUp ? { followUp } : {} }),
      transformResponse: (res: ApiEnvelope<AppointmentDetail>) => res.data,
      invalidatesTags: (_r, _e, { id }) => changed(id),
    }),
    cancelAppointment: build.mutation<AppointmentDetail, { perspective: Perspective; id: string; category?: string; reason?: string }>({
      query: ({ perspective, id, ...body }) => ({ url: `${item(perspective, id)}/cancel`, method: "POST", body }),
      transformResponse: (res: ApiEnvelope<AppointmentDetail>) => res.data,
      invalidatesTags: (_r, _e, { id }) => changed(id),
    }),
    rescheduleAppointment: build.mutation<AppointmentDetail, { perspective: Exclude<Perspective, "doctor">; id: string; start: string; reason?: string }>({
      query: ({ perspective, id, ...body }) => ({ url: `${item(perspective, id)}/reschedule`, method: "POST", body }),
      transformResponse: (res: ApiEnvelope<AppointmentDetail>) => res.data,
      invalidatesTags: (_r, _e, { id }) => changed(id),
    }),
    updateAppointmentNotes: build.mutation<AppointmentDetail, { perspective: Exclude<Perspective, "patient">; id: string; notes: NotesInput }>({
      query: ({ perspective, id, notes }) => ({ url: `${item(perspective, id)}/notes`, method: "PATCH", body: notes }),
      transformResponse: (res: ApiEnvelope<AppointmentDetail>) => res.data,
      invalidatesTags: (_r, _e, { id }) => [{ type: "Appointment", id }],
    }),

    // ---- finding a doctor & booking -------------------------------------------------
    searchDoctors: build.query<Paginated<DoctorSearchResult> & { range?: { from: string; to: string } }, DoctorSearchParams>({
      query: (params) => ({ url: "/doctor/appointments/search", params: cleanParams(params) }),
      transformResponse: (res: ListResponse<DoctorSearchResult> & { range?: { from: string; to: string } }, _m, arg) => ({
        items: res.data,
        range: res.range,
        pagination: toPagination(res.pagination, arg.limit ?? 10),
      }),
      providesTags: ["Slots"],
    }),
    /** Reserves the slot for a few minutes while the patient fills in details. */
    holdAppointment: build.mutation<AppointmentDetail, BookingInput>({
      query: (body) => ({ url: "/doctor/appointments/holds", method: "POST", body }),
      transformResponse: (res: ApiEnvelope<AppointmentDetail>) => res.data,
      invalidatesTags: [listTag, "Slots"],
    }),
    confirmHold: build.mutation<AppointmentDetail, { id: string } & IntakeInput>({
      query: ({ id, ...body }) => ({ url: `/doctor/appointments/holds/${encodeURIComponent(id)}/confirm`, method: "POST", body }),
      transformResponse: (res: ApiEnvelope<AppointmentDetail>) => res.data,
      invalidatesTags: (_r, _e, { id }) => changed(id),
    }),
    releaseHold: build.mutation<unknown, string>({
      query: (id) => ({ url: `/doctor/appointments/holds/${encodeURIComponent(id)}`, method: "DELETE" }),
      invalidatesTags: (_r, _e, id) => changed(id),
    }),
    /** Hold and confirm in one step. */
    bookAppointment: build.mutation<AppointmentDetail, BookingInput>({
      query: (body) => ({ url: "/doctor/appointments", method: "POST", body }),
      transformResponse: (res: ApiEnvelope<AppointmentDetail>) => res.data,
      invalidatesTags: [listTag, "Slots"],
    }),
    adminBookAppointment: build.mutation<AppointmentDetail, AdminBookingInput>({
      query: (body) => ({ url: "/doctor/appointments/admin/book", method: "POST", body }),
      transformResponse: (res: ApiEnvelope<AppointmentDetail>) => res.data,
      invalidatesTags: [listTag, "Slots"],
    }),
  }),
});

export const {
  useAppointmentsQuery,
  useAppointmentQuery,
  useAppointmentTransitionMutation,
  useCancelAppointmentMutation,
  useRescheduleAppointmentMutation,
  useUpdateAppointmentNotesMutation,
  useSearchDoctorsQuery,
  useHoldAppointmentMutation,
  useConfirmHoldMutation,
  useReleaseHoldMutation,
  useBookAppointmentMutation,
  useAdminBookAppointmentMutation,
} = appointmentsApi;

/** Alternatives the backend offers when a slot is gone (error.details.suggestedSlots). */
export function suggestedSlotsOf(error: unknown): SuggestedSlot[] {
  const details = (error as { details?: { suggestedSlots?: unknown } } | undefined)?.details;
  return Array.isArray(details?.suggestedSlots) ? (details.suggestedSlots as SuggestedSlot[]) : [];
}
