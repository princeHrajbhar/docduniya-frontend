import { baseApi } from "@/core/api/baseApi";
import { cleanParams, toPagination, type ApiEnvelope, type Paginated, type Pagination } from "@/core/api/types";
import type { PatientProfile } from "@/modules/patient/api";

export const PATIENT_STATUSES = ["active", "inactive"] as const;

/** Admin responses populate the owning account. */
export type AdminPatient = PatientProfile & { userId?: string | { _id?: string; id?: string; email?: string; isActive?: boolean } };

export type AdminPatientParams = {
  page?: number;
  limit?: number;
  search?: string;
  gender?: string;
  bloodGroup?: string;
  status?: string;
  city?: string;
  sortBy?: "createdAt" | "updatedAt" | "firstName" | "dateOfBirth" | "patientCode";
  sortOrder?: "asc" | "desc";
};

export const accountEmailOf = (p: AdminPatient) => (typeof p.userId === "object" ? p.userId?.email : undefined);

type ListResponse<T> = { success: true; data: T[]; pagination: Pagination };
const ROOT = "/patient/profile/admin";
const at = (id: string, rest = "") => `${ROOT}/${encodeURIComponent(id)}${rest}`;
const listTag = { type: "AdminPatient" as const, id: "LIST" };
const one = (id: string) => [{ type: "AdminPatient" as const, id }, listTag];

/** Admin & super-admin: every patient profile (health-backend /api/patient/profile/admin). */
export const adminPatientsApi = baseApi.injectEndpoints({
  overrideExisting: process.env.NODE_ENV === "development",
  endpoints: (build) => ({
    adminPatients: build.query<Paginated<AdminPatient>, AdminPatientParams>({
      query: (params) => ({ url: ROOT, params: cleanParams(params) }),
      transformResponse: (res: ListResponse<AdminPatient>, _m, arg) => ({ items: res.data, pagination: toPagination(res.pagination, arg.limit ?? 20) }),
      providesTags: (r) => [listTag, ...(r?.items.map((p) => ({ type: "AdminPatient" as const, id: p.id })) ?? [])],
    }),
    adminPatient: build.query<AdminPatient, string>({
      query: (id) => at(id),
      transformResponse: (res: ApiEnvelope<AdminPatient>) => res.data,
      providesTags: (_r, _e, id) => [{ type: "AdminPatient", id }],
    }),
    adminCreatePatient: build.mutation<AdminPatient, Record<string, unknown> & { userId: string }>({
      query: (body) => ({ url: ROOT, method: "POST", body }),
      transformResponse: (res: ApiEnvelope<AdminPatient>) => res.data,
      invalidatesTags: [listTag],
    }),
    adminUpdatePatient: build.mutation<AdminPatient, { id: string; changes: Record<string, unknown> }>({
      query: ({ id, changes }) => ({ url: at(id), method: "PATCH", body: changes }),
      transformResponse: (res: ApiEnvelope<AdminPatient>) => res.data,
      invalidatesTags: (_r, _e, { id }) => one(id),
    }),
    adminDeletePatient: build.mutation<unknown, string>({
      query: (id) => ({ url: at(id), method: "DELETE" }),
      invalidatesTags: [listTag],
    }),
    adminSetPatientPhoto: build.mutation<unknown, { id: string; file: File }>({
      query: ({ id, file }) => {
        const body = new FormData();
        body.append("photo", file);
        return { url: at(id, "/photo"), method: "PUT", body };
      },
      invalidatesTags: (_r, _e, { id }) => one(id),
    }),
    adminRemovePatientPhoto: build.mutation<unknown, string>({
      query: (id) => ({ url: at(id, "/photo"), method: "DELETE" }),
      invalidatesTags: (_r, _e, id) => one(id),
    }),
  }),
});

export const {
  useAdminPatientsQuery,
  useAdminPatientQuery,
  useAdminCreatePatientMutation,
  useAdminUpdatePatientMutation,
  useAdminDeletePatientMutation,
  useAdminSetPatientPhotoMutation,
  useAdminRemovePatientPhotoMutation,
} = adminPatientsApi;
