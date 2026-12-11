import { baseApi } from "@/core/api/baseApi";
import { cleanParams, toPagination, type ApiEnvelope, type Paginated, type Pagination } from "@/core/api/types";
import type { DoctorProfile, DoctorProfileInput, ProfileAssetSlot } from "@/modules/doctor/profile/api";

export const DOCTOR_STATUSES = ["active", "inactive", "suspended"] as const;
export const DOCTOR_SORTS = ["createdAt", "updatedAt", "firstName", "practiceStartYear", "doctorCode", "averageRating", "totalReviews"] as const;

export type AdminDoctorSummary = {
  id: string;
  doctorCode?: string;
  slug: string | null;
  user: { id: string; email?: string; isActive?: boolean };
  displayName: string;
  gender: string;
  phone: string;
  primarySpecialization: string;
  systemOfMedicine?: string;
  yearsOfExperience: number | null;
  city: string | null;
  consultationModes: string[];
  averageRating: number;
  totalReviews: number;
  profilePhotoUrl: string | null;
  verificationStatus: DoctorProfile["verificationStatus"];
  status: DoctorProfile["status"];
  isProfilePublic: boolean;
  isFeatured: boolean;
  createdAt: string;
  updatedAt: string;
};

export type AdminDoctorParams = {
  page?: number;
  limit?: number;
  search?: string;
  specialization?: string;
  city?: string;
  systemOfMedicine?: string;
  consultationMode?: string;
  verificationStatus?: string;
  status?: string;
  isProfilePublic?: "" | "true" | "false";
  isFeatured?: "" | "true" | "false";
  minRating?: number;
  sortBy?: (typeof DOCTOR_SORTS)[number];
  sortOrder?: "asc" | "desc";
};

type Section = "registrations" | "qualifications";
type ListResponse<T> = { success: true; data: T[]; pagination: Pagination };

const ROOT = "/doctor/profile/admin";
const at = (id: string, rest = "") => `${ROOT}/${encodeURIComponent(id)}${rest}`;
const listTag = { type: "AdminDoctor" as const, id: "LIST" };
const one = (id: string) => [{ type: "AdminDoctor" as const, id }, listTag];
const file = (f: File) => {
  const body = new FormData();
  body.append("file", f);
  return body;
};

/** Admin & super-admin: every doctor profile (health-backend /api/doctor/profile/admin). */
export const adminDoctorsApi = baseApi.injectEndpoints({
  overrideExisting: process.env.NODE_ENV === "development",
  endpoints: (build) => ({
    adminDoctors: build.query<Paginated<AdminDoctorSummary>, AdminDoctorParams>({
      query: (params) => ({ url: ROOT, params: cleanParams(params) }),
      transformResponse: (res: ListResponse<AdminDoctorSummary>, _m, arg) => ({ items: res.data, pagination: toPagination(res.pagination, arg.limit ?? 20) }),
      providesTags: (r) => [listTag, ...(r?.items.map((d) => ({ type: "AdminDoctor" as const, id: d.id })) ?? [])],
    }),
    adminDoctor: build.query<DoctorProfile, string>({
      query: (id) => at(id),
      transformResponse: (res: ApiEnvelope<DoctorProfile>) => res.data,
      providesTags: (_r, _e, id) => [{ type: "AdminDoctor", id }],
    }),
    adminCreateDoctor: build.mutation<DoctorProfile, DoctorProfileInput & { userId: string }>({
      query: (body) => ({ url: ROOT, method: "POST", body }),
      transformResponse: (res: ApiEnvelope<DoctorProfile>) => res.data,
      invalidatesTags: [listTag],
    }),
    adminUpdateDoctor: build.mutation<DoctorProfile, { id: string; changes: DoctorProfileInput }>({
      query: ({ id, changes }) => ({ url: at(id), method: "PATCH", body: changes }),
      transformResponse: (res: ApiEnvelope<DoctorProfile>) => res.data,
      invalidatesTags: (_r, _e, { id }) => one(id),
    }),
    adminDeleteDoctor: build.mutation<unknown, string>({
      query: (id) => ({ url: at(id), method: "DELETE" }),
      invalidatesTags: [listTag],
    }),
    decideDoctorVerification: build.mutation<DoctorProfile, { id: string; status: string; notes?: string }>({
      query: ({ id, ...body }) => ({ url: at(id, "/verification"), method: "PATCH", body }),
      transformResponse: (res: ApiEnvelope<DoctorProfile>) => res.data,
      invalidatesTags: (_r, _e, { id }) => one(id),
    }),
    changeDoctorStatus: build.mutation<DoctorProfile, { id: string; status: string; reason?: string }>({
      query: ({ id, ...body }) => ({ url: at(id, "/status"), method: "PATCH", body }),
      transformResponse: (res: ApiEnvelope<DoctorProfile>) => res.data,
      invalidatesTags: (_r, _e, { id }) => [...one(id), "Slots", "Schedule"],
    }),
    verifyDoctorPayout: build.mutation<DoctorProfile, { id: string; status: string }>({
      query: ({ id, status }) => ({ url: at(id, "/payout-verification"), method: "PATCH", body: { status } }),
      transformResponse: (res: ApiEnvelope<DoctorProfile>) => res.data,
      invalidatesTags: (_r, _e, { id }) => one(id),
    }),
    verifyDoctorItem: build.mutation<DoctorProfile, { id: string; section: Section; itemId: string; status: string }>({
      query: ({ id, section, itemId, status }) => ({ url: at(id, `/${section}/${encodeURIComponent(itemId)}/verification`), method: "PATCH", body: { status } }),
      transformResponse: (res: ApiEnvelope<DoctorProfile>) => res.data,
      invalidatesTags: (_r, _e, { id }) => one(id),
    }),
    adminSetDoctorAsset: build.mutation<unknown, { id: string; slot: ProfileAssetSlot; file: File }>({
      query: ({ id, slot, file: f }) => ({ url: at(id, `/files/${slot}`), method: "PUT", body: file(f) }),
      invalidatesTags: (_r, _e, { id }) => one(id),
    }),
    adminRemoveDoctorAsset: build.mutation<unknown, { id: string; slot: ProfileAssetSlot }>({
      query: ({ id, slot }) => ({ url: at(id, `/files/${slot}`), method: "DELETE" }),
      invalidatesTags: (_r, _e, { id }) => one(id),
    }),
    adminSetDoctorItemDocument: build.mutation<unknown, { id: string; section: Section; itemId: string; file: File }>({
      query: ({ id, section, itemId, file: f }) => ({ url: at(id, `/${section}/${encodeURIComponent(itemId)}/document`), method: "PUT", body: file(f) }),
      invalidatesTags: (_r, _e, { id }) => one(id),
    }),
  }),
});

export const {
  useAdminDoctorsQuery,
  useAdminDoctorQuery,
  useAdminCreateDoctorMutation,
  useAdminUpdateDoctorMutation,
  useAdminDeleteDoctorMutation,
  useDecideDoctorVerificationMutation,
  useChangeDoctorStatusMutation,
  useVerifyDoctorPayoutMutation,
  useVerifyDoctorItemMutation,
  useAdminSetDoctorAssetMutation,
  useAdminRemoveDoctorAssetMutation,
  useAdminSetDoctorItemDocumentMutation,
} = adminDoctorsApi;
