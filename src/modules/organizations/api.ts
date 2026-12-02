import { api, clean, unwrapData, unwrapPage, type Envelope, type Paged, type Params } from "@/shared/api/baseApi";
import type { Organization, OrganizationCard, OrganizationSummary } from "./types";

const ROOT = "doctor/organizations";
const MINE = `${ROOT}/mine`;
const ADMIN = `${ROOT}/admin`;
type Body = { id: string; body: object };

export const organizationsApi = api.injectEndpoints({
  endpoints: (build) => ({
    /** Verified organizations doctors can join. */
    listOpenOrganizations: build.query<Paged<OrganizationCard>, Params>({ query: (params) => ({ url: ROOT, params: clean(params) }), transformResponse: unwrapPage<OrganizationCard>, providesTags: ["Organization"] }),
    listMyOrganizations: build.query<OrganizationSummary[], void>({ query: () => MINE, transformResponse: (r: Envelope<OrganizationSummary[]>) => r.data, providesTags: ["Organization"] }),
    getMyOrganization: build.query<Organization, string>({ query: (id) => `${MINE}/${id}`, transformResponse: unwrapData<Organization>, providesTags: ["Organization"] }),
    createOrganization: build.mutation<Organization, object>({ query: (body) => ({ url: MINE, method: "POST", body }), transformResponse: unwrapData<Organization>, invalidatesTags: ["Organization"] }),
    updateOrganization: build.mutation<unknown, Body>({ query: ({ id, body }) => ({ url: `${MINE}/${id}`, method: "PATCH", body }), invalidatesTags: ["Organization"] }),
    uploadOrganizationCertificate: build.mutation<unknown, { id: string; form: FormData }>({ query: ({ id, form }) => ({ url: `${MINE}/${id}/files/registration-certificate`, method: "PUT", body: form }), invalidatesTags: ["Organization"] }),
    submitOrganization: build.mutation<unknown, string>({ query: (id) => ({ url: `${MINE}/${id}/verification/submit`, method: "POST" }), invalidatesTags: ["Organization"] }),
    deleteOrganization: build.mutation<unknown, string>({ query: (id) => ({ url: `${MINE}/${id}`, method: "DELETE" }) }),

    listOrganizations: build.query<Paged<OrganizationSummary>, Params>({ query: (params) => ({ url: ADMIN, params: clean(params) }), transformResponse: unwrapPage<OrganizationSummary>, providesTags: ["Organization"] }),
    getOrganization: build.query<Organization, string>({ query: (id) => `${ADMIN}/${id}`, transformResponse: unwrapData<Organization>, providesTags: ["Organization"] }),
    decideOrganization: build.mutation<unknown, Body>({ query: ({ id, body }) => ({ url: `${ADMIN}/${id}/verification`, method: "PATCH", body }), invalidatesTags: ["Organization"] }),
    changeOrganizationStatus: build.mutation<unknown, Body>({ query: ({ id, body }) => ({ url: `${ADMIN}/${id}/status`, method: "PATCH", body }), invalidatesTags: ["Organization"] }),
  }),
});

export const {
  useListOpenOrganizationsQuery, useListMyOrganizationsQuery, useGetMyOrganizationQuery, useCreateOrganizationMutation,
  useUpdateOrganizationMutation, useUploadOrganizationCertificateMutation, useSubmitOrganizationMutation, useDeleteOrganizationMutation,
  useListOrganizationsQuery, useGetOrganizationQuery, useDecideOrganizationMutation, useChangeOrganizationStatusMutation,
} = organizationsApi;
