import { api, clean, unwrapPage, type Envelope, type Paged, type Params } from "@/shared/api/baseApi";
import type { InvitableDoctor, Membership, Side } from "./types";

const ROOT = "doctor/memberships";
type Act = { side: Side; id: string; action: "accept" | "reject" | "withdraw" | "leave" | "remove" };

/** Two-way joining between doctors and organizations. */
export const membershipsApi = api.injectEndpoints({
  endpoints: (build) => ({
    listDoctorMemberships: build.query<Paged<Membership>, Params>({ query: (params) => ({ url: `${ROOT}/doctor`, params: clean(params) }), transformResponse: unwrapPage<Membership>, providesTags: ["Membership"] }),
    listOrganizationMemberships: build.query<Paged<Membership>, Params>({ query: (params) => ({ url: `${ROOT}/organization`, params: clean(params) }), transformResponse: unwrapPage<Membership>, providesTags: ["Membership"] }),
    listAllMemberships: build.query<Paged<Membership>, Params>({ query: (params) => ({ url: `${ROOT}/admin`, params: clean(params) }), transformResponse: unwrapPage<Membership>, providesTags: ["Membership"] }),
    findDoctorsToInvite: build.query<InvitableDoctor[], Params>({ query: (params) => ({ url: `${ROOT}/organization/doctors`, params: clean(params) }), transformResponse: (r: Envelope<InvitableDoctor[]>) => r.data, providesTags: ["Membership", "Doctor"] }),
    requestToJoin: build.mutation<unknown, object>({ query: (body) => ({ url: `${ROOT}/doctor/requests`, method: "POST", body }), invalidatesTags: ["Membership"] }),
    inviteDoctor: build.mutation<unknown, object>({ query: (body) => ({ url: `${ROOT}/organization/invitations`, method: "POST", body }), invalidatesTags: ["Membership"] }),
    actOnMembership: build.mutation<unknown, Act>({ query: ({ side, id, action }) => ({ url: `${ROOT}/${side}/${id}/${action}`, method: "POST", body: {} }), invalidatesTags: ["Membership", "Organization", "Schedule"] }),
  }),
});

export const {
  useListDoctorMembershipsQuery, useListOrganizationMembershipsQuery, useListAllMembershipsQuery, useFindDoctorsToInviteQuery,
  useRequestToJoinMutation, useInviteDoctorMutation, useActOnMembershipMutation,
} = membershipsApi;
