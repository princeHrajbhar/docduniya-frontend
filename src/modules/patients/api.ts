import { api, clean, unwrapData, unwrapPage, type Paged, type Params } from "@/shared/api/baseApi";
import type { PatientProfile } from "./types";

const MINE = "patient/profile/me";
const ADMIN = "patient/profile/admin";

/** Existing list entries without server-added ids, since the backend replaces whole lists. */
export function keepEntries(items: object[] | undefined, fields: string[]) {
  return (items ?? []).map((item) => Object.fromEntries(Object.entries(item).filter(([key, value]) => fields.includes(key) && value !== null && value !== undefined)));
}

export const patientsApi = api.injectEndpoints({
  endpoints: (build) => ({
    getMyPatient: build.query<PatientProfile, void>({ query: () => MINE, transformResponse: unwrapData<PatientProfile>, providesTags: ["Patient"] }),
    createMyPatient: build.mutation<unknown, object>({ query: (body) => ({ url: MINE, method: "POST", body }) }),
    updateMyPatient: build.mutation<unknown, object>({ query: (body) => ({ url: MINE, method: "PATCH", body }), invalidatesTags: ["Patient"] }),
    uploadMyPhoto: build.mutation<unknown, FormData>({ query: (body) => ({ url: `${MINE}/photo`, method: "PUT", body }), invalidatesTags: ["Patient"] }),
    listPatients: build.query<Paged<PatientProfile>, Params>({ query: (params) => ({ url: ADMIN, params: clean(params) }), transformResponse: unwrapPage<PatientProfile>, providesTags: ["Patient"] }),
    getPatient: build.query<PatientProfile, string>({ query: (id) => `${ADMIN}/${id}`, transformResponse: unwrapData<PatientProfile>, providesTags: ["Patient"] }),
    updatePatient: build.mutation<unknown, { id: string; body: object }>({ query: ({ id, body }) => ({ url: `${ADMIN}/${id}`, method: "PATCH", body }), invalidatesTags: ["Patient"] }),
  }),
});

export const { useGetMyPatientQuery, useCreateMyPatientMutation, useUpdateMyPatientMutation, useUploadMyPhotoMutation, useListPatientsQuery, useGetPatientQuery, useUpdatePatientMutation } = patientsApi;
