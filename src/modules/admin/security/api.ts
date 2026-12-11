import { baseApi } from "@/core/api/baseApi";
import type { ApiEnvelope } from "@/core/api/types";

export type IpBlock = {
  id: string;
  address: string;
  reason: string;
  enabled: boolean;
  expiresAt?: string | null;
  createdBy?: string;
  createdAt: string;
  updatedAt: string;
};

export type IpBlockInput = { address: string; reason: string; enabled?: boolean; expiresAt?: string | null };
export type IpBlockChanges = Partial<Pick<IpBlockInput, "reason" | "enabled" | "expiresAt">>;

export function isBlockActive(block: IpBlock): boolean {
  return block.enabled && (!block.expiresAt || new Date(block.expiresAt) > new Date());
}

/** IP blocking (health-backend /api/security; requires security.manage). */
export const securityApi = baseApi.injectEndpoints({
  // Dev hot reload re-runs this file; let the new definitions replace the old ones.
  overrideExisting: process.env.NODE_ENV === "development",
  endpoints: (build) => ({
    ipBlocks: build.query<IpBlock[], void>({
      query: () => "/security/ip-blocks",
      transformResponse: (res: ApiEnvelope<IpBlock[]>) => res.data,
      providesTags: ["IpBlock"],
    }),
    createIpBlock: build.mutation<ApiEnvelope<IpBlock>, IpBlockInput>({
      query: (body) => ({ url: "/security/ip-blocks", method: "POST", body }),
      invalidatesTags: ["IpBlock"],
    }),
    updateIpBlock: build.mutation<ApiEnvelope<IpBlock>, { id: string; changes: IpBlockChanges }>({
      query: ({ id, changes }) => ({ url: `/security/ip-blocks/${encodeURIComponent(id)}`, method: "PATCH", body: changes }),
      invalidatesTags: ["IpBlock"],
    }),
    deleteIpBlock: build.mutation<unknown, string>({
      query: (id) => ({ url: `/security/ip-blocks/${encodeURIComponent(id)}`, method: "DELETE" }),
      invalidatesTags: ["IpBlock"],
    }),
  }),
});

export const { useIpBlocksQuery, useCreateIpBlockMutation, useUpdateIpBlockMutation, useDeleteIpBlockMutation } = securityApi;
