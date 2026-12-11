import { baseApi } from "@/core/api/baseApi";
import { cleanParams, toPagination, type ApiEnvelope, type Paginated, type Pagination } from "@/core/api/types";
import type { MembershipAction, MembershipSide, MembershipStatus } from "./constants";

export type MembershipActions = { canAccept: boolean; canReject: boolean; canWithdraw: boolean; canLeave: boolean; canRemove: boolean; canEdit: boolean };

export type MembershipSummary = {
  id: string;
  status: MembershipStatus;
  initiatedBy: "doctor" | "organization";
  organization: { id: string; name?: string; organizationCode?: string; type?: string; city?: string; status?: string };
  doctor: { id: string; name?: string; doctorCode?: string; primarySpecialization?: string; verificationStatus?: string };
  designation: string | null;
  department: string | null;
  employmentType: string | null;
  isFeatured: boolean;
  message: string | null;
  expiresAt: string | null;
  joinedAt: string | null;
  endedAt: string | null;
  actions: MembershipActions;
  updatedAt: string;
};

export type MembershipDetail = MembershipSummary & {
  organizationId: string;
  doctorId: string;
  practiceLocationId?: string;
  endReason?: string;
  endedByRole?: string;
  statusHistory?: { from?: string; to: string; changedByRole?: string; message?: string; reason?: string; changedAt: string }[];
};

export type MembershipListParams = { page?: number; limit?: number; status?: string; initiatedBy?: string; organizationId?: string; doctorId?: string };

export type DoctorLookupResult = {
  id: string;
  name: string;
  doctorCode?: string;
  primarySpecialization?: string;
  additionalSpecializations: string[];
  yearsOfExperience: number | null;
  city: string | null;
  verificationStatus: string;
  averageRating: number;
  membership: { id: string; status: string; initiatedBy: string } | null;
};
export type DoctorLookupParams = { page?: number; limit?: number; search?: string; specialization?: string; city?: string; organizationId?: string };

export type RoleFields = { designation?: string; department?: string; employmentType?: string };

const path = (side: MembershipSide) => `/doctor/memberships/${side}`;
const listTag = { type: "Membership" as const, id: "LIST" };
type ListResponse<T> = { data: T[]; pagination: Partial<Pagination> };

/** Doctor ↔ organization memberships (health-backend /api/doctor/memberships). */
export const membershipsApi = baseApi.injectEndpoints({
  // Dev hot reload re-runs this file; let the new definitions replace the old ones.
  overrideExisting: process.env.NODE_ENV === "development",
  endpoints: (build) => ({
    memberships: build.query<Paginated<MembershipSummary>, { side: MembershipSide; params: MembershipListParams }>({
      query: ({ side, params }) => ({ url: path(side), params: cleanParams(params) }),
      transformResponse: (res: ListResponse<MembershipSummary>, _m, arg) => ({ items: res.data, pagination: toPagination(res.pagination, arg.params.limit ?? 20) }),
      providesTags: (r) => [listTag, ...(r?.items.map((m) => ({ type: "Membership" as const, id: m.id })) ?? [])],
    }),
    membership: build.query<MembershipDetail, { side: MembershipSide; id: string }>({
      query: ({ side, id }) => `${path(side)}/${encodeURIComponent(id)}`,
      transformResponse: (res: ApiEnvelope<MembershipDetail>) => res.data,
      providesTags: (_r, _e, { id }) => [{ type: "Membership", id }],
    }),
    requestToJoin: build.mutation<MembershipDetail, { organizationId: string; message?: string; practiceLocationId?: string } & RoleFields>({
      query: (body) => ({ url: `${path("doctor")}/requests`, method: "POST", body }),
      transformResponse: (res: ApiEnvelope<MembershipDetail>) => res.data,
      invalidatesTags: [listTag, "OrganizationBrowse"],
    }),
    inviteDoctor: build.mutation<MembershipDetail, { organizationId: string; doctorId: string; message?: string; isFeatured?: boolean } & RoleFields>({
      query: (body) => ({ url: `${path("organization")}/invitations`, method: "POST", body }),
      transformResponse: (res: ApiEnvelope<MembershipDetail>) => res.data,
      invalidatesTags: [listTag],
    }),
    lookupDoctors: build.query<Paginated<DoctorLookupResult>, DoctorLookupParams>({
      query: (params) => ({ url: `${path("organization")}/doctors`, params: cleanParams(params) }),
      transformResponse: (res: ListResponse<DoctorLookupResult>, _m, arg) => ({ items: res.data, pagination: toPagination(res.pagination, arg.limit ?? 10) }),
      providesTags: [listTag],
    }),
    membershipAction: build.mutation<MembershipDetail, { side: MembershipSide; id: string; action: MembershipAction; body?: Record<string, unknown> }>({
      query: ({ side, id, action, body }) => ({ url: `${path(side)}/${encodeURIComponent(id)}/${action}`, method: "POST", body: body ?? {} }),
      transformResponse: (res: ApiEnvelope<MembershipDetail>) => res.data,
      // Membership changes move the organization's doctor count and who can be scheduled.
      invalidatesTags: (_r, _e, { id }) => [listTag, { type: "Membership", id }, "Organization", "OrganizationBrowse"],
    }),
    updateMembership: build.mutation<MembershipDetail, { side: "organization" | "admin"; id: string; changes: Record<string, unknown> }>({
      query: ({ side, id, changes }) => ({ url: `${path(side)}/${encodeURIComponent(id)}`, method: "PATCH", body: changes }),
      transformResponse: (res: ApiEnvelope<MembershipDetail>) => res.data,
      invalidatesTags: (_r, _e, { id }) => [listTag, { type: "Membership", id }],
    }),
  }),
});

export const {
  useMembershipsQuery,
  useMembershipQuery,
  useRequestToJoinMutation,
  useInviteDoctorMutation,
  useLookupDoctorsQuery,
  useMembershipActionMutation,
  useUpdateMembershipMutation,
} = membershipsApi;
