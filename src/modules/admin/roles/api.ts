import { baseApi } from "@/core/api/baseApi";
import type { ApiEnvelope } from "@/core/api/types";
import type { Permission } from "@/core/auth/types";

export type Role = {
  id: string;
  name: string;
  slug: string;
  description?: string;
  permissions: Permission[];
  isSystem: boolean;
  isAssignable: boolean;
  userCount: number;
  createdAt: string;
  updatedAt: string;
};

export type PermissionInfo = { key: Permission; label: string; module: string };
export type RoleInput = { name: string; slug?: string; description?: string; permissions: Permission[]; isAssignable?: boolean };

/** Roles & permissions (health-backend /api/roles; requires roles.manage). */
export const rolesApi = baseApi.injectEndpoints({
  // Dev hot reload re-runs this file; let the new definitions replace the old ones.
  overrideExisting: process.env.NODE_ENV === "development",
  endpoints: (build) => ({
    roles: build.query<{ roles: Role[]; permissions: PermissionInfo[] }, void>({
      query: () => "/roles",
      transformResponse: (res: ApiEnvelope<Role[]> & { permissions: PermissionInfo[] }) => ({ roles: res.data, permissions: res.permissions }),
      providesTags: ["Role"],
    }),
    createRole: build.mutation<ApiEnvelope<Role>, RoleInput>({
      query: (body) => ({ url: "/roles", method: "POST", body }),
      invalidatesTags: ["Role"],
    }),
    updateRole: build.mutation<ApiEnvelope<Role>, { id: string; changes: Partial<RoleInput> }>({
      query: ({ id, changes }) => ({ url: `/roles/${encodeURIComponent(id)}`, method: "PATCH", body: changes }),
      // Permissions may have changed for the signed-in admin too.
      invalidatesTags: ["Role", "Me"],
    }),
    deleteRole: build.mutation<unknown, string>({
      query: (id) => ({ url: `/roles/${encodeURIComponent(id)}`, method: "DELETE" }),
      invalidatesTags: ["Role"],
    }),
  }),
});

export const { useRolesQuery, useCreateRoleMutation, useUpdateRoleMutation, useDeleteRoleMutation } = rolesApi;
