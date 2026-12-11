import { baseApi } from "@/core/api/baseApi";
import { cleanParams, toPagination, type ApiEnvelope, type Paginated, type Pagination } from "@/core/api/types";
import type { RatingSummary } from "@/modules/doctor/reviews/api";

export const REVIEW_STATUSES = ["published", "hidden", "removed"] as const;
export const COMMENT_MAX_LENGTH = 2000;

type Content = {
  id: string;
  rating: number;
  comment: string | null;
  visitDate: string | null;
  consultationMode: string | null;
  isVerifiedVisit: boolean;
  doctorReply: { text: string; repliedAt: string; updatedAt: string | null } | null;
  createdAt: string;
  editedAt: string | null;
};
type DoctorRef = { id: string | null; displayName?: string; primarySpecialization?: string | null; doctorCode?: string | null };

export type PublicReview = Content & { doctorId: string | null; reviewer: { displayName: string; isAnonymous: boolean } };
export type OwnReview = Content & { doctor: DoctorRef; isAnonymous: boolean; status: string; moderationReason: string | null; updatedAt: string };
export type AdminReview = Content & {
  doctor: DoctorRef;
  reviewer: { userId: string | null; patientId: string | null; displayName: string | null; isAnonymous: boolean };
  status: string;
  moderationReason: string | null;
  moderatedBy: string | null;
  moderatedAt: string | null;
  updatedAt: string;
};

export type ReviewInput = { rating?: number; comment?: string | null; isAnonymous?: boolean; visitDate?: string | null; consultationMode?: string | null };
export type AdminReviewParams = { page?: number; limit?: number; doctorId?: string; patientId?: string; status?: string; rating?: number; hasReply?: "true" | "false" | ""; search?: string; sortBy?: string; sortOrder?: "asc" | "desc" };
export type PublicReviewParams = { page?: number; limit?: number; rating?: number; withComment?: "true"; sortBy?: "createdAt" | "rating"; sortOrder?: "asc" | "desc" };

const myTag = { type: "MyReview" as const, id: "LIST" };
const adminTag = { type: "Review" as const, id: "LIST" };
type ListResponse<T> = { data: T[]; pagination: Partial<Pagination> };

/** Patient and admin review endpoints (health-backend /api/doctor/reviews). Doctors use modules/doctor/reviews. */
export const reviewsApi = baseApi.injectEndpoints({
  // Dev hot reload re-runs this file; let the new definitions replace the old ones.
  overrideExisting: process.env.NODE_ENV === "development",
  endpoints: (build) => ({
    // ---- anyone signed in: one doctor's published reviews ---------------------------
    doctorPublicReviews: build.query<Paginated<PublicReview>, { doctorId: string; params: PublicReviewParams }>({
      query: ({ doctorId, params }) => ({ url: `/doctor/reviews/doctors/${encodeURIComponent(doctorId)}`, params: cleanParams(params) }),
      transformResponse: (res: ListResponse<PublicReview>, _m, arg) => ({ items: res.data, pagination: toPagination(res.pagination, arg.params.limit ?? 20) }),
      providesTags: ["Review"],
    }),
    doctorRatingSummary: build.query<RatingSummary, string>({
      query: (doctorId) => `/doctor/reviews/doctors/${encodeURIComponent(doctorId)}/summary`,
      transformResponse: (res: ApiEnvelope<RatingSummary>) => res.data,
      providesTags: ["Review"],
    }),

    // ---- patient: own reviews --------------------------------------------------------
    myReviews: build.query<Paginated<OwnReview>, { page?: number; limit?: number }>({
      query: (params) => ({ url: "/doctor/reviews/mine", params: cleanParams(params) }),
      transformResponse: (res: ListResponse<OwnReview>, _m, arg) => ({ items: res.data, pagination: toPagination(res.pagination, arg.limit ?? 20) }),
      providesTags: (r) => [myTag, ...(r?.items.map((x) => ({ type: "MyReview" as const, id: x.id })) ?? [])],
    }),
    myReview: build.query<OwnReview, string>({
      query: (id) => `/doctor/reviews/mine/${encodeURIComponent(id)}`,
      transformResponse: (res: ApiEnvelope<OwnReview>) => res.data,
      providesTags: (_r, _e, id) => [{ type: "MyReview", id }],
    }),
    createReview: build.mutation<OwnReview, ReviewInput & { doctorId: string; rating: number }>({
      query: (body) => ({ url: "/doctor/reviews", method: "POST", body }),
      transformResponse: (res: ApiEnvelope<OwnReview>) => res.data,
      invalidatesTags: [myTag, "Review"],
    }),
    updateMyReview: build.mutation<OwnReview, { id: string; changes: ReviewInput }>({
      query: ({ id, changes }) => ({ url: `/doctor/reviews/mine/${encodeURIComponent(id)}`, method: "PATCH", body: changes }),
      transformResponse: (res: ApiEnvelope<OwnReview>) => res.data,
      invalidatesTags: (_r, _e, { id }) => [myTag, { type: "MyReview", id }, "Review"],
    }),
    deleteMyReview: build.mutation<unknown, string>({
      query: (id) => ({ url: `/doctor/reviews/mine/${encodeURIComponent(id)}`, method: "DELETE" }),
      invalidatesTags: [myTag, "Review"],
    }),

    // ---- admin: every review ---------------------------------------------------------
    adminReviews: build.query<Paginated<AdminReview>, AdminReviewParams>({
      query: (params) => ({ url: "/doctor/reviews/admin", params: cleanParams(params) }),
      transformResponse: (res: ListResponse<AdminReview>, _m, arg) => ({ items: res.data, pagination: toPagination(res.pagination, arg.limit ?? 20) }),
      providesTags: (r) => [adminTag, ...(r?.items.map((x) => ({ type: "Review" as const, id: x.id })) ?? [])],
    }),
    adminReview: build.query<AdminReview, string>({
      query: (id) => `/doctor/reviews/admin/${encodeURIComponent(id)}`,
      transformResponse: (res: ApiEnvelope<AdminReview>) => res.data,
      providesTags: (_r, _e, id) => [{ type: "Review", id }],
    }),
    adminUpdateReview: build.mutation<AdminReview, { id: string; changes: ReviewInput }>({
      query: ({ id, changes }) => ({ url: `/doctor/reviews/admin/${encodeURIComponent(id)}`, method: "PATCH", body: changes }),
      transformResponse: (res: ApiEnvelope<AdminReview>) => res.data,
      invalidatesTags: (_r, _e, { id }) => [adminTag, { type: "Review", id }, "DoctorReview"],
    }),
    moderateReview: build.mutation<AdminReview, { id: string; status: string; reason?: string }>({
      query: ({ id, ...body }) => ({ url: `/doctor/reviews/admin/${encodeURIComponent(id)}/moderation`, method: "PATCH", body }),
      transformResponse: (res: ApiEnvelope<AdminReview>) => res.data,
      invalidatesTags: (_r, _e, { id }) => [adminTag, { type: "Review", id }, "DoctorReview"],
    }),
    adminDeleteReply: build.mutation<AdminReview, string>({
      query: (id) => ({ url: `/doctor/reviews/admin/${encodeURIComponent(id)}/reply`, method: "DELETE" }),
      transformResponse: (res: ApiEnvelope<AdminReview>) => res.data,
      invalidatesTags: (_r, _e, id) => [adminTag, { type: "Review", id }, "DoctorReview"],
    }),
    adminDeleteReview: build.mutation<unknown, string>({
      query: (id) => ({ url: `/doctor/reviews/admin/${encodeURIComponent(id)}`, method: "DELETE" }),
      invalidatesTags: [adminTag, "DoctorReview"],
    }),
    recalculateRatings: build.mutation<unknown, void>({
      query: () => ({ url: "/doctor/reviews/admin/recalculate-ratings", method: "POST" }),
      invalidatesTags: [adminTag, "AdminDoctor", "DoctorProfile"],
    }),
  }),
});

export const {
  useDoctorPublicReviewsQuery,
  useDoctorRatingSummaryQuery,
  useMyReviewsQuery,
  useMyReviewQuery,
  useCreateReviewMutation,
  useUpdateMyReviewMutation,
  useDeleteMyReviewMutation,
  useAdminReviewsQuery,
  useAdminReviewQuery,
  useAdminUpdateReviewMutation,
  useModerateReviewMutation,
  useAdminDeleteReplyMutation,
  useAdminDeleteReviewMutation,
  useRecalculateRatingsMutation,
} = reviewsApi;
