import { baseApi } from "@/core/api/baseApi";
import { cleanParams, toPagination, type ApiEnvelope, type Paginated, type Pagination } from "@/core/api/types";
import { env } from "@/core/config/env";

export type AdminUser = {
  id: string;
  email: string;
  role: string;
  isVerified: boolean;
  isActive?: boolean;
  mustChangePassword?: boolean;
  failedLoginAttempts: number;
  lockedUntil?: string | null;
  lastFailedLoginAt?: string | null;
  createdAt: string;
  updatedAt: string;
};

export type UserSession = { id: string; userAgent?: string; ip?: string; lastUsedAt?: string; createdAt: string; expiresAt: string };
export type AssignableRole = { id: string; name: string; slug: string; isSystem: boolean };

export type UserListParams = { page?: number; limit?: number; search?: string; role?: string; isVerified?: "true" | "false" | "" };
export type CreateUserInput = { email: string; password: string; role: string };
export type UpdateUserInput = Partial<{ email: string; password: string; isVerified: boolean; role: string }>;

export function isLocked(user: Pick<AdminUser, "lockedUntil">): boolean {
  return Boolean(user.lockedUntil && new Date(user.lockedUntil) > new Date());
}

/** User management (health-backend /api/user; requires users.manage). */
export const usersApi = baseApi.injectEndpoints({
  // Dev hot reload re-runs this file; let the new definitions replace the old ones.
  overrideExisting: process.env.NODE_ENV === "development",
  endpoints: (build) => ({
    users: build.query<Paginated<AdminUser>, UserListParams>({
      query: (params) => ({ url: "/user", params: cleanParams(params) }),
      transformResponse: (res: { data: AdminUser[]; pagination: Partial<Pagination> & { pages?: number } }, _meta, arg) => ({
        items: res.data,
        pagination: toPagination(res.pagination, arg.limit ?? 10),
      }),
      providesTags: (result) => [
        { type: "User", id: "LIST" },
        ...(result?.items.map((u) => ({ type: "User" as const, id: u.id })) ?? []),
      ],
    }),
    user: build.query<AdminUser, string>({
      query: (id) => `/user/${encodeURIComponent(id)}`,
      transformResponse: (res: ApiEnvelope<AdminUser & { _id?: string }>) => ({ ...res.data, id: res.data.id ?? String(res.data._id) }),
      providesTags: (_r, _e, id) => [{ type: "User", id }],
    }),
    createUser: build.mutation<ApiEnvelope<AdminUser & { onboardingEmailSent?: boolean }>, CreateUserInput>({
      query: (body) => ({ url: "/user", method: "POST", body: { ...body, isVerified: true } }),
      invalidatesTags: [{ type: "User", id: "LIST" }, "Role"],
    }),
    updateUser: build.mutation<ApiEnvelope<AdminUser>, { id: string; changes: UpdateUserInput }>({
      query: ({ id, changes }) => ({ url: `/user/${encodeURIComponent(id)}`, method: "PATCH", body: changes }),
      invalidatesTags: (_r, _e, { id }) => [{ type: "User", id }, { type: "User", id: "LIST" }, "Role"],
    }),
    setVerification: build.mutation<ApiEnvelope<AdminUser>, { id: string; isVerified: boolean }>({
      query: ({ id, isVerified }) => ({ url: `/user/${encodeURIComponent(id)}/verify`, method: "PATCH", body: { isVerified } }),
      invalidatesTags: (_r, _e, { id }) => [{ type: "User", id }, { type: "User", id: "LIST" }],
    }),
    unlockUser: build.mutation<ApiEnvelope<AdminUser>, string>({
      query: (id) => ({ url: `/user/${encodeURIComponent(id)}/unlock`, method: "PATCH" }),
      invalidatesTags: (_r, _e, id) => [{ type: "User", id }, { type: "User", id: "LIST" }],
    }),
    deleteUser: build.mutation<ApiEnvelope<{ id: string }>, string>({
      query: (id) => ({ url: `/user/${encodeURIComponent(id)}`, method: "DELETE" }),
      invalidatesTags: [{ type: "User", id: "LIST" }, "Role"],
    }),
    userSessions: build.query<UserSession[], string>({
      query: (id) => `/user/${encodeURIComponent(id)}/sessions`,
      transformResponse: (res: ApiEnvelope<UserSession[]>) => res.data,
      providesTags: (_r, _e, id) => [{ type: "UserSessions", id }],
    }),
    revokeUserSession: build.mutation<unknown, { userId: string; sessionId: string }>({
      query: ({ userId, sessionId }) => ({ url: `/user/${encodeURIComponent(userId)}/sessions/${encodeURIComponent(sessionId)}`, method: "DELETE" }),
      invalidatesTags: (_r, _e, { userId }) => [{ type: "UserSessions", id: userId }],
    }),
    revokeAllUserSessions: build.mutation<ApiEnvelope<{ revokedCount: number }>, string>({
      query: (userId) => ({ url: `/user/${encodeURIComponent(userId)}/sessions`, method: "DELETE" }),
      invalidatesTags: (_r, _e, userId) => [{ type: "UserSessions", id: userId }],
    }),
    lockStatus: build.query<{ email: string; isLocked: boolean; lockedUntil: string | null; failedLoginAttempts: number; lastFailedLoginAt: string | null }, string>({
      query: (email) => `/user/lock-status/${encodeURIComponent(email)}`,
      transformResponse: (res: ApiEnvelope<{ email: string; isLocked: boolean; lockedUntil: string | null; failedLoginAttempts: number; lastFailedLoginAt: string | null }>) => res.data,
    }),
    assignableRoles: build.query<AssignableRole[], void>({
      query: () => "/roles/assignable",
      transformResponse: (res: ApiEnvelope<AssignableRole[]>) => res.data,
      providesTags: ["Role"],
    }),
  }),
});

export const {
  useUsersQuery,
  useUserQuery,
  useCreateUserMutation,
  useUpdateUserMutation,
  useSetVerificationMutation,
  useUnlockUserMutation,
  useDeleteUserMutation,
  useUserSessionsQuery,
  useRevokeUserSessionMutation,
  useRevokeAllUserSessionsMutation,
  useLazyLockStatusQuery,
  useAssignableRolesQuery,
} = usersApi;

/**
 * XLSX export. Downloaded with fetch (not RTK Query) because the response is a file, then
 * handed to the browser; the session cookie authorises it like any other request.
 */
export async function downloadUsersExport(params: Omit<UserListParams, "page" | "limit">): Promise<void> {
  const query = new URLSearchParams(cleanParams(params) as Record<string, string>);
  const response = await fetch(`${env.apiBaseUrl}/user/export${query.size ? `?${query}` : ""}`, {
    credentials: "include",
    headers: { "X-Requested-With": "XMLHttpRequest" },
  });
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw { status: response.status, data: body };
  }
  const blob = await response.blob();
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `users-${new Date().toISOString().slice(0, 10)}.xlsx`;
  link.click();
  URL.revokeObjectURL(url);
}
