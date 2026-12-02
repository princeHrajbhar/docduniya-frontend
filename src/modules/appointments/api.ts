import { api, clean, unwrapData, unwrapPage, type Paged, type Params } from "@/shared/api/baseApi";
import type { Appointment, AppointmentSide, AppointmentSummary, SearchedDoctor, Slots } from "./types";

const ROOT = "doctor/appointments";
/** The backend's URL segment for each side of an appointment. */
const at = (side: AppointmentSide) => `${ROOT}/${side === "patient" ? "mine" : side}`;

type One = { side: AppointmentSide; id: string };

export const appointmentsApi = api.injectEndpoints({
  endpoints: (build) => ({
    searchDoctors: build.query<Paged<SearchedDoctor>, Params>({ query: (params) => ({ url: `${ROOT}/search`, params: clean(params) }), transformResponse: unwrapPage<SearchedDoctor>, providesTags: ["Schedule"] }),
    getSlots: build.query<Slots, { doctorId: string; params: Params }>({ query: ({ doctorId, params }) => ({ url: `doctor/availability/doctors/${doctorId}/slots`, params: clean(params) }), transformResponse: unwrapData<Slots>, providesTags: ["Appointment", "Schedule"] }),
    listAppointments: build.query<Paged<AppointmentSummary>, { side: AppointmentSide; params: Params }>({ query: ({ side, params }) => ({ url: at(side), params: clean(params) }), transformResponse: unwrapPage<AppointmentSummary>, providesTags: ["Appointment"] }),
    getAppointment: build.query<Appointment, One>({ query: ({ side, id }) => `${at(side)}/${id}`, transformResponse: unwrapData<Appointment>, providesTags: ["Appointment"] }),
    bookAppointment: build.mutation<Appointment, object>({ query: (body) => ({ url: ROOT, method: "POST", body }), transformResponse: unwrapData<Appointment>, invalidatesTags: ["Appointment"] }),
    cancelAppointment: build.mutation<unknown, One & { reason?: string }>({ query: ({ side, id, reason }) => ({ url: `${at(side)}/${id}/cancel`, method: "POST", body: reason ? { reason } : {} }), invalidatesTags: ["Appointment"] }),
    rescheduleAppointment: build.mutation<unknown, One & { start: string }>({ query: ({ side, id, start }) => ({ url: `${at(side)}/${id}/reschedule`, method: "POST", body: { start } }), invalidatesTags: ["Appointment"] }),
    moveAppointment: build.mutation<unknown, One & { step: string }>({ query: ({ side, id, step }) => ({ url: `${at(side)}/${id}/${step}`, method: "POST", body: {} }), invalidatesTags: ["Appointment"] }),
    saveNotes: build.mutation<unknown, One & { body: object }>({ query: ({ side, id, body }) => ({ url: `${at(side)}/${id}/notes`, method: "PATCH", body }), invalidatesTags: ["Appointment"] }),
  }),
});

export const {
  useSearchDoctorsQuery, useGetSlotsQuery, useListAppointmentsQuery, useGetAppointmentQuery, useBookAppointmentMutation,
  useCancelAppointmentMutation, useRescheduleAppointmentMutation, useMoveAppointmentMutation, useSaveNotesMutation,
} = appointmentsApi;
