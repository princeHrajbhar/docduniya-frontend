import { api, clean, unwrapData, unwrapPage, type Paged, type Params } from "@/shared/api/baseApi";
import type { DoctorProfile, DoctorSummary } from "./types";

const MINE = "doctor/profile/me";
const ADMIN = "doctor/profile/admin";
type Body = { id: string; body: object };

export const doctorsApi = api.injectEndpoints({
  endpoints: (build) => ({
    getMyDoctor: build.query<DoctorProfile, void>({ query: () => MINE, transformResponse: unwrapData<DoctorProfile>, providesTags: ["Doctor"] }),
    createMyDoctor: build.mutation<unknown, object>({ query: (body) => ({ url: MINE, method: "POST", body }) }),
    updateMyDoctor: build.mutation<unknown, object>({ query: (body) => ({ url: MINE, method: "PATCH", body }), invalidatesTags: ["Doctor"] }),
    uploadMyDoctorFile: build.mutation<unknown, { path: string; form: FormData }>({ query: ({ path, form }) => ({ url: `${MINE}/${path}`, method: "PUT", body: form }), invalidatesTags: ["Doctor"] }),
    submitMyVerification: build.mutation<unknown, void>({ query: () => ({ url: `${MINE}/verification/submit`, method: "POST" }), invalidatesTags: ["Doctor"] }),

    listDoctors: build.query<Paged<DoctorSummary>, Params>({ query: (params) => ({ url: ADMIN, params: clean(params) }), transformResponse: unwrapPage<DoctorSummary>, providesTags: ["Doctor"] }),
    getDoctor: build.query<DoctorProfile, string>({ query: (id) => `${ADMIN}/${id}`, transformResponse: unwrapData<DoctorProfile>, providesTags: ["Doctor"] }),
    decideDoctor: build.mutation<unknown, Body>({ query: ({ id, body }) => ({ url: `${ADMIN}/${id}/verification`, method: "PATCH", body }), invalidatesTags: ["Doctor"] }),
    changeDoctorStatus: build.mutation<unknown, Body>({ query: ({ id, body }) => ({ url: `${ADMIN}/${id}/status`, method: "PATCH", body }), invalidatesTags: ["Doctor"] }),
    verifyCredential: build.mutation<unknown, { id: string; section: string; itemId: string; status: string }>({
      query: ({ id, section, itemId, status }) => ({ url: `${ADMIN}/${id}/${section}/${itemId}/verification`, method: "PATCH", body: { status } }),
      invalidatesTags: ["Doctor"],
    }),
  }),
});

export const {
  useGetMyDoctorQuery, useCreateMyDoctorMutation, useUpdateMyDoctorMutation, useUploadMyDoctorFileMutation, useSubmitMyVerificationMutation,
  useListDoctorsQuery, useGetDoctorQuery, useDecideDoctorMutation, useChangeDoctorStatusMutation, useVerifyCredentialMutation,
} = doctorsApi;
