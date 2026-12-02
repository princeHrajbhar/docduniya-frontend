import { api, unwrapData, type Envelope } from "@/shared/api/baseApi";

export type Role = { id: string; name: string; slug: string; description?: string; permissions?: string[]; isSystem: boolean; userCount?: number };
export type Permission = { key: string; label: string; module: string };
export type IpBlock = { id: string; address: string; reason: string; enabled: boolean; expiresAt?: string };

/** Roles, permissions and blocked IP addresses. */
export const accessApi = api.injectEndpoints({
  endpoints: (build) => ({
    getRoles: build.query<{ roles: Role[]; permissions: Permission[] }, void>({
      query: () => "roles",
      transformResponse: (r: Envelope<Role[]>) => ({ roles: r.data, permissions: (r.permissions ?? []) as Permission[] }),
      providesTags: ["Role"],
    }),
    createRole: build.mutation<unknown, object>({ query: (body) => ({ url: "roles", method: "POST", body }), invalidatesTags: ["Role"] }),
    deleteRole: build.mutation<unknown, string>({ query: (id) => ({ url: `roles/${id}`, method: "DELETE" }), invalidatesTags: ["Role"] }),
    getIpBlocks: build.query<IpBlock[], void>({ query: () => "security/ip-blocks", transformResponse: unwrapData<IpBlock[]>, providesTags: ["IpBlock"] }),
    blockIp: build.mutation<unknown, object>({ query: (body) => ({ url: "security/ip-blocks", method: "POST", body }), invalidatesTags: ["IpBlock"] }),
    setIpBlock: build.mutation<unknown, { id: string; enabled: boolean }>({ query: ({ id, enabled }) => ({ url: `security/ip-blocks/${id}`, method: "PATCH", body: { enabled } }), invalidatesTags: ["IpBlock"] }),
    removeIpBlock: build.mutation<unknown, string>({ query: (id) => ({ url: `security/ip-blocks/${id}`, method: "DELETE" }), invalidatesTags: ["IpBlock"] }),
  }),
});

export const { useGetRolesQuery, useCreateRoleMutation, useDeleteRoleMutation, useGetIpBlocksQuery, useBlockIpMutation, useSetIpBlockMutation, useRemoveIpBlockMutation } = accessApi;
