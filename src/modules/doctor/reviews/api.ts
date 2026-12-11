import { baseApi } from "@/core/api/baseApi";
import { cleanParams, toPagination, type Paginated, type Pagination } from "@/core/api/types";

export type RatingSummary = {
  averageRating: number;
  totalReviews: number;
  fiveStar: number;
  fourStar: number;
  threeStar: number;
  twoStar: number;
  oneStar: number;
};

export type ReceivedReview = {
  id: string;
  rating: number;
  comment: string | null;
  visitDate: string | null;
  consultationMode: string | null;
  isVerifiedVisit: boolean;
  doctorReply: { text: string; repliedAt: string; updatedAt: string | null } | null;
  reviewer: { displayName: string; isAnonymous: boolean };
  status: "published" | "hidden" | "removed";
  moderationReason: string | null;
  createdAt: string;
  editedAt: string | null;
};

export type ReviewListParams = { page?: number; limit?: number; hasReply?: "true" | "false" | "" };
export const REPLY_MAX_LENGTH = 1000;

/** Reviews about the signed-in doctor (health-backend /api/doctor/reviews/received). */
export const doctorReviewsApi = baseApi.injectEndpoints({
  // Dev hot reload re-runs this file; let the new definitions replace the old ones.
  overrideExisting: process.env.NODE_ENV === "development",
  endpoints: (build) => ({
    receivedReviews: build.query<Paginated<ReceivedReview> & { summary: RatingSummary }, ReviewListParams>({
      query: (params) => ({ url: "/doctor/reviews/received", params: cleanParams(params) }),
      transformResponse: (res: { summary: RatingSummary; data: ReceivedReview[]; pagination: Partial<Pagination> }, _m, arg) => ({
        summary: res.summary,
        items: res.data,
        pagination: toPagination(res.pagination, arg.limit ?? 10),
      }),
      providesTags: ["DoctorReview"],
    }),
    replyToReview: build.mutation<unknown, { id: string; text: string }>({
      query: ({ id, text }) => ({ url: `/doctor/reviews/received/${encodeURIComponent(id)}/reply`, method: "PUT", body: { text } }),
      invalidatesTags: ["DoctorReview"],
    }),
    deleteReviewReply: build.mutation<unknown, string>({
      query: (id) => ({ url: `/doctor/reviews/received/${encodeURIComponent(id)}/reply`, method: "DELETE" }),
      invalidatesTags: ["DoctorReview"],
    }),
  }),
});

export const { useReceivedReviewsQuery, useReplyToReviewMutation, useDeleteReviewReplyMutation } = doctorReviewsApi;
