import { api, clean, unwrapData, type Params, type Envelope } from "@/shared/api/baseApi";

export type Schedule = {
  id: string;
  name?: string;
  doctor?: { id: string; name?: string };
  organization: { id: string; name?: string; city?: string };
  status: "active" | "paused";
  consultationModes: string[];
  effectiveFrom: string;
  effectiveUntil?: string | null;
  slotDurationMinutes: number;
  maxPatientsPerSlot: number;
  weeklyHours: Record<string, string[]>;
};

const ROOT = "doctor/availability";

export const schedulesApi = api.injectEndpoints({
  endpoints: (build) => ({
    /** Schedules at organizations the viewer created (admins: any). */
    listSchedules: build.query<Schedule[], Params>({ query: (params) => ({ url: `${ROOT}/schedules`, params: clean(params) }), transformResponse: (r: Envelope<Schedule[]>) => r.data, providesTags: ["Schedule"] }),
    getMySchedules: build.query<Schedule[], void>({ query: () => `${ROOT}/me/schedules`, transformResponse: unwrapData<Schedule[]>, providesTags: ["Schedule"] }),
    createSchedule: build.mutation<unknown, object>({ query: (body) => ({ url: `${ROOT}/schedules`, method: "POST", body }), invalidatesTags: ["Schedule"] }),
    updateSchedule: build.mutation<unknown, { id: string; body: object }>({ query: ({ id, body }) => ({ url: `${ROOT}/schedules/${id}`, method: "PATCH", body }), invalidatesTags: ["Schedule"] }),
    deleteSchedule: build.mutation<unknown, string>({ query: (id) => ({ url: `${ROOT}/schedules/${id}`, method: "DELETE" }), invalidatesTags: ["Schedule"] }),
    addTimeOff: build.mutation<unknown, { id: string; body: object }>({ query: ({ id, body }) => ({ url: `${ROOT}/schedules/${id}/time-off`, method: "POST", body }), invalidatesTags: ["Schedule", "Appointment"] }),
  }),
});

export const { useListSchedulesQuery, useGetMySchedulesQuery, useCreateScheduleMutation, useUpdateScheduleMutation, useDeleteScheduleMutation, useAddTimeOffMutation } = schedulesApi;
