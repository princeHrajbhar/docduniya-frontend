import { baseApi } from "@/core/api/baseApi";
import { cleanParams, toPagination, type ApiEnvelope, type Paginated, type Pagination } from "@/core/api/types";
import type { AssetSlot, OrganizationScope } from "./constants";

export type Asset = { url?: string | null; originalName?: string; mimeType?: string; size?: number; storageKey?: string };
export type Address = { line1: string; line2?: string; landmark?: string; city: string; district?: string; state: string; postalCode: string; country: string };
export type Department = { _id?: string; name: string; description?: string; floor?: string; phone?: string };
export type OperatingHours = { _id?: string; dayOfWeek: string; openTime: string; closeTime: string };
export type Accreditation = { _id?: string; body: string; name?: string; certificateNumber?: string; validFrom?: string; validUntil?: string; certificate?: Asset };
export type Registration = { establishmentRegistrationNumber?: string; registrationAuthority?: string; registeredOn?: string; validUntil?: string; gstNumber?: string; panNumber?: string; certificate?: Asset };

export type Organization = {
  id: string;
  organizationCode: string;
  slug?: string;
  name: string;
  type: string;
  ownershipType?: string;
  tagline?: string;
  description?: string;
  establishedYear?: number;
  phone: string;
  alternatePhone?: string;
  emergencyPhone?: string;
  email?: string;
  website?: string;
  address: Address;
  location?: { type: "Point"; coordinates: [number, number] };
  directions?: string;
  specialties: string[];
  services: string[];
  facilities: string[];
  departments: Department[];
  languagesSpoken: string[];
  bedCount?: number;
  icuBedCount?: number;
  timezone: string;
  operatingHours: OperatingHours[];
  isOpen24x7: boolean;
  hasEmergencyServices: boolean;
  registration?: Registration;
  accreditations: Accreditation[];
  logo?: Asset;
  coverPhoto?: Asset;
  photos: Asset[];
  ownerUserId: string | { _id: string; email?: string };
  stats?: { activeDoctors?: number };
  isAcceptingJoinRequests: boolean;
  isListed: boolean;
  verificationStatus: "pending" | "under_review" | "verified" | "rejected";
  verificationNotes?: string;
  submittedForVerificationAt?: string;
  verifiedAt?: string;
  status: "active" | "inactive" | "suspended";
  statusReason?: string;
  profileCompletion: { percentage: number; missingFields: string[] };
  createdAt: string;
  updatedAt: string;
};

export type OrganizationSummary = {
  id: string;
  organizationCode: string;
  slug: string | null;
  name: string;
  type: string;
  city: string | null;
  phone: string;
  logoUrl: string | null;
  owner: { id: string; email?: string; isActive?: boolean };
  activeDoctors: number;
  isAcceptingJoinRequests: boolean;
  verificationStatus: Organization["verificationStatus"];
  submittedForVerificationAt: string | null;
  isListed: boolean;
  status: Organization["status"];
  createdAt: string;
  updatedAt: string;
};

export type OrganizationCard = {
  id: string;
  organizationCode: string;
  slug: string | null;
  name: string;
  type: string;
  tagline: string | null;
  logoUrl: string | null;
  address: Address;
  phone: string;
  specialties: string[];
  hasEmergencyServices: boolean;
  isOpen24x7: boolean;
  isAcceptingJoinRequests: boolean;
  activeDoctors: number;
  distanceKm?: number | null;
};

export type OrganizationPublic = OrganizationCard & {
  ownershipType: string | null;
  description: string | null;
  establishedYear: number | null;
  coverPhotoUrl: string | null;
  photoUrls: (string | null)[];
  alternatePhone: string | null;
  emergencyPhone: string | null;
  email: string | null;
  website: string | null;
  directions: string | null;
  services: string[];
  facilities: string[];
  departments: { name: string; description?: string; floor?: string; phone?: string }[];
  languagesSpoken: string[];
  bedCount: number | null;
  icuBedCount: number | null;
  timezone: string;
  operatingHours: { dayOfWeek: string; openTime: string; closeTime: string }[];
  accreditations: { body: string; name?: string; validUntil?: string }[];
  isVerified: boolean;
  isOwnOrganization: boolean;
};

export type AdminOrganizationParams = {
  page?: number;
  limit?: number;
  search?: string;
  city?: string;
  type?: string;
  status?: string;
  verificationStatus?: string;
  isListed?: "true" | "false" | "";
  ownerUserId?: string;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
};
export type BrowseParams = {
  page?: number;
  limit?: number;
  search?: string;
  city?: string;
  type?: string;
  specialty?: string;
  hasEmergencyServices?: "true";
  isOpen24x7?: "true";
  acceptingJoinRequests?: "true";
  lng?: number;
  lat?: number;
  radiusKm?: number;
};

const root = (scope: OrganizationScope) => `/doctor/organizations/${scope}`;
const item = (scope: OrganizationScope, id: string) => `${root(scope)}/${encodeURIComponent(id)}`;
const listTag = { type: "Organization" as const, id: "LIST" };
const one = (id: string) => [listTag, { type: "Organization" as const, id }, "OrganizationBrowse" as const];
type ListResponse<T> = { data: T[]; pagination: Partial<Pagination> };
const file = (f: File) => {
  const body = new FormData();
  body.append("file", f);
  return body;
};

/** Organizations (health-backend /api/doctor/organizations): own (/mine), every (/admin) and browse (/). */
export const organizationsApi = baseApi.injectEndpoints({
  // Dev hot reload re-runs this file; let the new definitions replace the old ones.
  overrideExisting: process.env.NODE_ENV === "development",
  endpoints: (build) => ({
    myOrganizations: build.query<OrganizationSummary[], void>({
      query: () => root("mine"),
      transformResponse: (res: ApiEnvelope<OrganizationSummary[]>) => res.data,
      providesTags: (r) => [listTag, ...(r?.map((o) => ({ type: "Organization" as const, id: o.id })) ?? [])],
    }),
    adminOrganizations: build.query<Paginated<OrganizationSummary>, AdminOrganizationParams>({
      query: (params) => ({ url: root("admin"), params: cleanParams(params) }),
      transformResponse: (res: ListResponse<OrganizationSummary>, _m, arg) => ({ items: res.data, pagination: toPagination(res.pagination, arg.limit ?? 20) }),
      providesTags: (r) => [listTag, ...(r?.items.map((o) => ({ type: "Organization" as const, id: o.id })) ?? [])],
    }),
    organization: build.query<Organization, { scope: OrganizationScope; id: string }>({
      query: ({ scope, id }) => item(scope, id),
      transformResponse: (res: ApiEnvelope<Organization>) => res.data,
      providesTags: (_r, _e, { id }) => [{ type: "Organization", id }],
    }),
    createOrganization: build.mutation<Organization, { scope: OrganizationScope; body: Record<string, unknown> }>({
      query: ({ scope, body }) => ({ url: root(scope), method: "POST", body }),
      transformResponse: (res: ApiEnvelope<Organization>) => res.data,
      invalidatesTags: [listTag],
    }),
    updateOrganization: build.mutation<Organization, { scope: OrganizationScope; id: string; changes: Record<string, unknown> }>({
      query: ({ scope, id, changes }) => ({ url: item(scope, id), method: "PATCH", body: changes }),
      transformResponse: (res: ApiEnvelope<Organization>) => res.data,
      invalidatesTags: (_r, _e, { id }) => one(id),
    }),
    deleteOrganization: build.mutation<unknown, { scope: OrganizationScope; id: string }>({
      query: ({ scope, id }) => ({ url: item(scope, id), method: "DELETE" }),
      invalidatesTags: [listTag, "OrganizationBrowse"],
    }),
    submitOrganization: build.mutation<Organization, string>({
      query: (id) => ({ url: `${item("mine", id)}/verification/submit`, method: "POST" }),
      transformResponse: (res: ApiEnvelope<Organization>) => res.data,
      invalidatesTags: (_r, _e, id) => one(id),
    }),
    decideOrganizationVerification: build.mutation<Organization, { id: string; status: string; notes?: string }>({
      query: ({ id, ...body }) => ({ url: `${item("admin", id)}/verification`, method: "PATCH", body }),
      transformResponse: (res: ApiEnvelope<Organization>) => res.data,
      invalidatesTags: (_r, _e, { id }) => one(id),
    }),
    changeOrganizationStatus: build.mutation<Organization, { id: string; status: string; reason?: string }>({
      query: ({ id, ...body }) => ({ url: `${item("admin", id)}/status`, method: "PATCH", body }),
      transformResponse: (res: ApiEnvelope<Organization>) => res.data,
      invalidatesTags: (_r, _e, { id }) => one(id),
    }),
    setOrganizationAsset: build.mutation<Organization, { scope: OrganizationScope; id: string; slot: AssetSlot; file: File }>({
      query: ({ scope, id, slot, file: f }) => ({ url: `${item(scope, id)}/files/${slot}`, method: "PUT", body: file(f) }),
      transformResponse: (res: ApiEnvelope<Organization>) => res.data,
      invalidatesTags: (_r, _e, { id }) => one(id),
    }),
    removeOrganizationAsset: build.mutation<Organization, { scope: OrganizationScope; id: string; slot: AssetSlot }>({
      query: ({ scope, id, slot }) => ({ url: `${item(scope, id)}/files/${slot}`, method: "DELETE" }),
      transformResponse: (res: ApiEnvelope<Organization>) => res.data,
      invalidatesTags: (_r, _e, { id }) => one(id),
    }),
    setAccreditationCertificate: build.mutation<Organization, { scope: OrganizationScope; id: string; itemId: string; file: File }>({
      query: ({ scope, id, itemId, file: f }) => ({ url: `${item(scope, id)}/accreditations/${encodeURIComponent(itemId)}/certificate`, method: "PUT", body: file(f) }),
      transformResponse: (res: ApiEnvelope<Organization>) => res.data,
      invalidatesTags: (_r, _e, { id }) => one(id),
    }),
    removeAccreditationCertificate: build.mutation<Organization, { scope: OrganizationScope; id: string; itemId: string }>({
      query: ({ scope, id, itemId }) => ({ url: `${item(scope, id)}/accreditations/${encodeURIComponent(itemId)}/certificate`, method: "DELETE" }),
      transformResponse: (res: ApiEnvelope<Organization>) => res.data,
      invalidatesTags: (_r, _e, { id }) => one(id),
    }),
    addOrganizationPhoto: build.mutation<Organization, { scope: OrganizationScope; id: string; file: File }>({
      query: ({ scope, id, file: f }) => ({ url: `${item(scope, id)}/photos`, method: "POST", body: file(f) }),
      transformResponse: (res: ApiEnvelope<Organization>) => res.data,
      invalidatesTags: (_r, _e, { id }) => one(id),
    }),
    removeOrganizationPhoto: build.mutation<Organization, { scope: OrganizationScope; id: string; index: number }>({
      query: ({ scope, id, index }) => ({ url: `${item(scope, id)}/photos/${index}`, method: "DELETE" }),
      transformResponse: (res: ApiEnvelope<Organization>) => res.data,
      invalidatesTags: (_r, _e, { id }) => one(id),
    }),

    // ---- browsing verified organizations (doctors, admins) ---------------------------
    browseOrganizations: build.query<Paginated<OrganizationCard>, BrowseParams>({
      query: (params) => ({ url: "/doctor/organizations", params: cleanParams(params) }),
      transformResponse: (res: ListResponse<OrganizationCard>, _m, arg) => ({ items: res.data, pagination: toPagination(res.pagination, arg.limit ?? 20) }),
      providesTags: ["OrganizationBrowse"],
    }),
    organizationPublic: build.query<OrganizationPublic, string>({
      query: (id) => `/doctor/organizations/${encodeURIComponent(id)}`,
      transformResponse: (res: ApiEnvelope<OrganizationPublic>) => res.data,
      providesTags: ["OrganizationBrowse"],
    }),
  }),
});

export const {
  useMyOrganizationsQuery,
  useAdminOrganizationsQuery,
  useOrganizationQuery,
  useCreateOrganizationMutation,
  useUpdateOrganizationMutation,
  useDeleteOrganizationMutation,
  useSubmitOrganizationMutation,
  useDecideOrganizationVerificationMutation,
  useChangeOrganizationStatusMutation,
  useSetOrganizationAssetMutation,
  useRemoveOrganizationAssetMutation,
  useSetAccreditationCertificateMutation,
  useRemoveAccreditationCertificateMutation,
  useAddOrganizationPhotoMutation,
  useRemoveOrganizationPhotoMutation,
  useBrowseOrganizationsQuery,
  useOrganizationPublicQuery,
} = organizationsApi;
