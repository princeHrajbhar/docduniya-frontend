import { api, clean, unwrapPage, type Paged, type Params } from "@/shared/api/baseApi";

export type Asset = { id?: string; _id?: string; originalName: string; url?: string; mimeType: string; module?: string; createdAt: string };

export const mediaApi = api.injectEndpoints({
  endpoints: (build) => ({
    listAssets: build.query<Paged<Asset>, Params>({ query: (params) => ({ url: "assets", params: clean(params) }), transformResponse: unwrapPage<Asset>, providesTags: ["Asset"] }),
    uploadAsset: build.mutation<unknown, FormData>({
      query: (form) => {
        // Blank optional fields are rejected by the backend.
        for (const key of ["title", "alt"]) if (!form.get(key)) form.delete(key);
        return { url: "assets", method: "POST", body: form };
      },
      invalidatesTags: ["Asset"],
    }),
    deleteAsset: build.mutation<unknown, string>({ query: (id) => ({ url: `assets/${id}`, method: "DELETE" }), invalidatesTags: ["Asset"] }),
  }),
});

export const { useListAssetsQuery, useUploadAssetMutation, useDeleteAssetMutation } = mediaApi;
