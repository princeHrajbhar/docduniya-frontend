import type { UserSession } from "@/modules/account/types";
import { api, clean, unwrapData, unwrapPage, type Envelope, type Paged, type Params } from "@/shared/api/baseApi";
import type { AdminUser, AssignableRole } from "./types";

export const usersApi = api.injectEndpoints({
  endpoints: (build) => ({
    listUsers: build.query<Paged<AdminUser>, Params>({ query: (params) => ({ url: "user", params: clean(params) }), transformResponse: unwrapPage<AdminUser>, providesTags: ["User"] }),
    getUser: build.query<AdminUser, string>({ query: (id) => `user/${id}`, transformResponse: unwrapData<AdminUser>, providesTags: ["User"] }),
    getUserSessions: build.query<UserSession[], string>({ query: (id) => `user/${id}/sessions`, transformResponse: (r: Envelope<UserSession[]>) => r.data, providesTags: ["User"] }),
    getAssignableRoles: build.query<AssignableRole[], void>({ query: () => "roles/assignable", transformResponse: unwrapData<AssignableRole[]>, providesTags: ["Role"] }),
    createUser: build.mutation<unknown, object>({ query: (body) => ({ url: "user", method: "POST", body }), invalidatesTags: ["User"] }),
    updateUser: build.mutation<unknown, { id: string; body: object }>({ query: ({ id, body }) => ({ url: `user/${id}`, method: "PATCH", body }), invalidatesTags: ["User"] }),
    setUserVerified: build.mutation<unknown, { id: string; isVerified: boolean }>({ query: ({ id, isVerified }) => ({ url: `user/${id}/verify`, method: "PATCH", body: { isVerified } }), invalidatesTags: ["User"] }),
    unlockUser: build.mutation<unknown, string>({ query: (id) => ({ url: `user/${id}/unlock`, method: "PATCH" }), invalidatesTags: ["User"] }),
    revokeSessions: build.mutation<unknown, { id: string; sessionId?: string }>({ query: ({ id, sessionId }) => ({ url: `user/${id}/sessions${sessionId ? `/${sessionId}` : ""}`, method: "DELETE" }), invalidatesTags: ["User"] }),
    deleteUser: build.mutation<unknown, string>({ query: (id) => ({ url: `user/${id}`, method: "DELETE" }) }),
  }),
});

export const {
  useListUsersQuery, useGetUserQuery, useGetUserSessionsQuery, useGetAssignableRolesQuery, useCreateUserMutation,
  useUpdateUserMutation, useSetUserVerifiedMutation, useUnlockUserMutation, useRevokeSessionsMutation, useDeleteUserMutation,
} = usersApi;
