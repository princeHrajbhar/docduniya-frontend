import { baseApi } from "@/core/api/baseApi";
import { cleanParams, toPagination, type ApiEnvelope, type Paginated, type Pagination } from "@/core/api/types";
import type { DayOfWeek, ScheduleMode } from "./constants";

type Ref = { id: string; name?: string };
export type DoctorRef = Ref & { doctorCode?: string; primarySpecialization?: string };
export type OrganizationRef = Ref & { organizationCode?: string; city?: string };

export type Break = { _id?: string; startTime: string; endTime: string; label?: string };
export type Shift = {
  _id?: string;
  startTime: string;
  endTime: string;
  breaks: Break[];
  slotDurationMinutes?: number;
  maxPatientsPerSlot?: number;
  consultationModes?: ScheduleMode[];
};
export type WeeklyShift = Shift & { dayOfWeek: DayOfWeek };
export type DateOverride = { _id?: string; date: string; isAvailable: boolean; shifts: Shift[]; reason?: string };
export type TimeOff = { _id?: string; startDate: string; endDate: string; reason?: string };

export type Schedule = {
  id: string;
  name: string;
  doctorId: string;
  organizationId: string;
  organization: OrganizationRef;
  practiceLocationId?: string;
  notes?: string;
  consultationModes: ScheduleMode[];
  timezone: string;
  effectiveFrom: string;
  effectiveUntil?: string;
  slotDurationMinutes: number;
  bufferMinutes?: number;
  maxPatientsPerSlot: number;
  bookingWindow?: { minNoticeMinutes?: number; maxAdvanceDays?: number };
  weeklyShifts: WeeklyShift[];
  dateOverrides: DateOverride[];
  timeOff: TimeOff[];
  status: "active" | "paused";
  weeklyHours: Partial<Record<DayOfWeek, string[]>>;
  updatedAt: string;
};

export type ScheduleSummary = {
  id: string;
  name: string;
  doctor: DoctorRef;
  organization: OrganizationRef;
  status: "active" | "paused";
  consultationModes: ScheduleMode[];
  timezone: string;
  effectiveFrom: string;
  effectiveUntil: string | null;
  slotDurationMinutes: number;
  maxPatientsPerSlot: number;
  weeklyHours: Partial<Record<DayOfWeek, string[]>>;
  upcomingTimeOff: number;
  updatedAt: string;
};

export type ScheduleListParams = { page?: number; limit?: number; organizationId?: string; doctorId?: string; status?: string };
export type ScheduleInput = Record<string, unknown>;

export type Slot = {
  start: string;
  end: string;
  startTime: string;
  endTime: string;
  timezone: string;
  organizationId: string;
  practiceLocationId?: string;
  consultationModes: ScheduleMode[];
  remaining: number;
};
export type SlotsResponse = {
  from: string;
  to: string;
  totalSlots: number;
  days: { date: string; slots: Slot[] }[];
  organizations: { id: string; name: string; organizationCode?: string; phone?: string; address?: { line1?: string; city?: string; state?: string } }[];
};
export type SlotsParams = { doctorId: string; from?: string; to?: string; organizationId?: string; mode?: string };

const base = "/doctor/availability";
const listTag = { type: "Schedule" as const, id: "LIST" };

/**
 * Doctor schedules (health-backend /api/doctor/availability). Organization creators and admins
 * manage schedules; doctors read their own; anyone signed in reads free slots.
 */
export const availabilityApi = baseApi.injectEndpoints({
  // Dev hot reload re-runs this file; let the new definitions replace the old ones.
  overrideExisting: process.env.NODE_ENV === "development",
  endpoints: (build) => ({
    schedules: build.query<Paginated<ScheduleSummary>, ScheduleListParams>({
      query: (params) => ({ url: `${base}/schedules`, params: cleanParams(params) }),
      transformResponse: (res: { data: ScheduleSummary[]; pagination: Partial<Pagination> }, _m, arg) => ({ items: res.data, pagination: toPagination(res.pagination, arg.limit ?? 20) }),
      providesTags: (r) => [listTag, ...(r?.items.map((s) => ({ type: "Schedule" as const, id: s.id })) ?? [])],
    }),
    schedule: build.query<Schedule, string>({
      query: (id) => `${base}/schedules/${encodeURIComponent(id)}`,
      transformResponse: (res: ApiEnvelope<Schedule>) => res.data,
      providesTags: (_r, _e, id) => [{ type: "Schedule", id }],
    }),
    mySchedules: build.query<Schedule[], void>({
      query: () => `${base}/me/schedules`,
      transformResponse: (res: ApiEnvelope<Schedule[]>) => res.data,
      providesTags: [listTag],
    }),
    createSchedule: build.mutation<Schedule, ScheduleInput>({
      query: (body) => ({ url: `${base}/schedules`, method: "POST", body }),
      transformResponse: (res: ApiEnvelope<Schedule>) => res.data,
      invalidatesTags: [listTag, "Slots"],
    }),
    updateSchedule: build.mutation<Schedule, { id: string; changes: ScheduleInput }>({
      query: ({ id, changes }) => ({ url: `${base}/schedules/${encodeURIComponent(id)}`, method: "PATCH", body: changes }),
      transformResponse: (res: ApiEnvelope<Schedule>) => res.data,
      invalidatesTags: (_r, _e, { id }) => [listTag, { type: "Schedule", id }, "Slots"],
    }),
    deleteSchedule: build.mutation<unknown, string>({
      query: (id) => ({ url: `${base}/schedules/${encodeURIComponent(id)}`, method: "DELETE" }),
      invalidatesTags: [listTag, "Slots"],
    }),
    addTimeOff: build.mutation<Schedule, { id: string; timeOff: TimeOff }>({
      query: ({ id, timeOff }) => ({ url: `${base}/schedules/${encodeURIComponent(id)}/time-off`, method: "POST", body: timeOff }),
      transformResponse: (res: ApiEnvelope<Schedule>) => res.data,
      invalidatesTags: (_r, _e, { id }) => [listTag, { type: "Schedule", id }, "Slots"],
    }),
    removeTimeOff: build.mutation<Schedule, { id: string; itemId: string }>({
      query: ({ id, itemId }) => ({ url: `${base}/schedules/${encodeURIComponent(id)}/time-off/${encodeURIComponent(itemId)}`, method: "DELETE" }),
      transformResponse: (res: ApiEnvelope<Schedule>) => res.data,
      invalidatesTags: (_r, _e, { id }) => [listTag, { type: "Schedule", id }, "Slots"],
    }),
    doctorSlots: build.query<SlotsResponse, SlotsParams>({
      query: ({ doctorId, ...params }) => ({ url: `${base}/doctors/${encodeURIComponent(doctorId)}/slots`, params: cleanParams(params) }),
      transformResponse: (res: ApiEnvelope<SlotsResponse>) => res.data,
      providesTags: ["Slots"],
      // Free slots change as other people book: keep them fresh.
      keepUnusedDataFor: 15,
    }),
  }),
});

export const {
  useSchedulesQuery,
  useScheduleQuery,
  useMySchedulesQuery,
  useCreateScheduleMutation,
  useUpdateScheduleMutation,
  useDeleteScheduleMutation,
  useAddTimeOffMutation,
  useRemoveTimeOffMutation,
  useDoctorSlotsQuery,
} = availabilityApi;
