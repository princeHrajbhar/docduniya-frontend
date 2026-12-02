import { api, clean, unwrapPage, type Paged, type Params } from "@/shared/api/baseApi";

export type Review = {
  id: string;
  rating: number;
  comment: string | null;
  createdAt: string;
  status: string;
  moderationReason?: string | null;
  doctorReply: { text: string } | null;
  reviewer?: { displayName?: string | null };
  doctor?: { displayName?: string };
};

const ROOT = "doctor/reviews";

export const reviewsApi = api.injectEndpoints({
  endpoints: (build) => ({
    listReceivedReviews: build.query<Paged<Review>, Params>({ query: (params) => ({ url: `${ROOT}/received`, params: clean(params) }), transformResponse: unwrapPage<Review>, providesTags: ["Review"] }),
    replyToReview: build.mutation<unknown, { id: string; text: string }>({ query: ({ id, text }) => ({ url: `${ROOT}/received/${id}/reply`, method: "PUT", body: { text } }), invalidatesTags: ["Review"] }),
    deleteReply: build.mutation<unknown, string>({ query: (id) => ({ url: `${ROOT}/received/${id}/reply`, method: "DELETE" }), invalidatesTags: ["Review"] }),
    createReview: build.mutation<unknown, object>({ query: (body) => ({ url: ROOT, method: "POST", body }), invalidatesTags: ["Review"] }),
    listAllReviews: build.query<Paged<Review>, Params>({ query: (params) => ({ url: `${ROOT}/admin`, params: clean(params) }), transformResponse: unwrapPage<Review>, providesTags: ["Review"] }),
    moderateReview: build.mutation<unknown, { id: string; body: object }>({ query: ({ id, body }) => ({ url: `${ROOT}/admin/${id}/moderation`, method: "PATCH", body }), invalidatesTags: ["Review"] }),
  }),
});

export const { useListReceivedReviewsQuery, useReplyToReviewMutation, useDeleteReplyMutation, useCreateReviewMutation, useListAllReviewsQuery, useModerateReviewMutation } = reviewsApi;
