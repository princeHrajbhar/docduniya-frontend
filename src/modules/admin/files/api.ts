import { baseApi } from "@/core/api/baseApi";
import { cleanParams, toPagination, type ApiEnvelope, type Paginated, type Pagination } from "@/core/api/types";

export type StoredAsset = {
  provider: string;
  storageKey: string;
  originalName: string;
  mimeType: string;
  size: number;
  extension: string;
  visibility: "public" | "private";
  uploadedAt: string;
  title?: string;
  description?: string;
  altText?: string;
  caption?: string;
  width?: number;
  height?: number;
  /** Time-limited URL (signed for private files). */
  url?: string;
};

export type ManagedFile = {
  id: string;
  ownerId: string;
  createdBy: string;
  category: string;
  label?: string;
  asset: StoredAsset;
  metadata?: Record<string, string>;
  createdAt: string;
  updatedAt: string;
};

export type FileListParams = { page?: number; limit?: number; search?: string; category?: string };
export type FileSeoInput = Partial<{ label: string; title: string; description: string; altText: string; caption: string }>;

/** Upload limits enforced by the backend (managedFile.route.ts). */
export const FILE_RULES = {
  maxBytes: 50 * 1024 * 1024,
  extensions: ["jpg", "jpeg", "png", "webp", "gif", "avif", "pdf", "doc", "docx", "txt", "csv", "json", "zip", "mp4", "webm", "mov", "avi", "mkv"],
} as const;

export function fileKind(asset: Pick<StoredAsset, "mimeType">): "image" | "video" | "pdf" | "document" {
  if (asset.mimeType.startsWith("image/")) return "image";
  if (asset.mimeType.startsWith("video/")) return "video";
  if (asset.mimeType === "application/pdf") return "pdf";
  return "document";
}

/** File manager (health-backend /api/files/admin; requires files.manage). */
export const filesApi = baseApi.injectEndpoints({
  // Dev hot reload re-runs this file; let the new definitions replace the old ones.
  overrideExisting: process.env.NODE_ENV === "development",
  endpoints: (build) => ({
    files: build.query<Paginated<ManagedFile>, FileListParams>({
      query: (params) => ({ url: "/files/admin", params: cleanParams(params) }),
      transformResponse: (res: { data: ManagedFile[]; pagination: Partial<Pagination> }, _meta, arg) => ({
        items: res.data,
        pagination: toPagination(res.pagination, arg.limit ?? 20),
      }),
      // Signed URLs expire after 15 minutes; don't keep lists around longer than that.
      keepUnusedDataFor: 120,
      providesTags: (result) => [{ type: "File", id: "LIST" }, ...(result?.items.map((f) => ({ type: "File" as const, id: f.id })) ?? [])],
    }),
    uploadFile: build.mutation<ApiEnvelope<ManagedFile>, FormData>({
      query: (body) => ({ url: "/files/admin", method: "POST", body }),
      invalidatesTags: [{ type: "File", id: "LIST" }],
    }),
    updateFileSeo: build.mutation<ApiEnvelope<ManagedFile>, { id: string; changes: FileSeoInput }>({
      query: ({ id, changes }) => ({ url: `/files/admin/${encodeURIComponent(id)}/seo`, method: "PATCH", body: changes }),
      invalidatesTags: (_r, _e, { id }) => [{ type: "File", id }],
    }),
    deleteFile: build.mutation<unknown, string>({
      query: (id) => ({ url: `/files/admin/${encodeURIComponent(id)}`, method: "DELETE" }),
      invalidatesTags: [{ type: "File", id: "LIST" }],
    }),
  }),
});

export const { useFilesQuery, useUploadFileMutation, useUpdateFileSeoMutation, useDeleteFileMutation } = filesApi;
