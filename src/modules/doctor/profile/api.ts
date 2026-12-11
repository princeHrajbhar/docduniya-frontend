import { baseApi } from "@/core/api/baseApi";
import type { ApiEnvelope } from "@/core/api/types";

type Asset = { url?: string; originalName?: string; mimeType?: string; storageKey?: string };

export type Registration = {
  _id?: string;
  council: string;
  registrationNumber: string;
  registrationType?: string;
  registrationYear?: number;
  state?: string;
  isPrimary?: boolean;
  verificationStatus?: string;
  certificate?: Asset;
};

export type Qualification = {
  _id?: string;
  degree: string;
  level: string;
  specialization?: string;
  institution: string;
  university?: string;
  yearOfCompletion: number;
  verificationStatus?: string;
  certificate?: Asset;
};

export type DoctorProfile = {
  id: string;
  doctorCode?: string;
  salutation?: string;
  firstName: string;
  middleName?: string;
  lastName?: string;
  fullName: string;
  displayName: string;
  gender: string;
  dateOfBirth?: string;
  phone: string;
  email?: string;
  headline?: string;
  bio?: string;
  languagesSpoken: string[];
  primarySpecialization: string;
  additionalSpecializations: string[];
  systemOfMedicine?: string;
  practiceStartYear?: number;
  yearsOfExperience: number | null;
  consultationModes: string[];
  averageConsultationMinutes?: number;
  isAcceptingNewPatients?: boolean;
  isProfilePublic?: boolean;
  registrations: Registration[];
  qualifications: Qualification[];
  agreements?: { termsAcceptedAt?: string; privacyPolicyAcceptedAt?: string; telemedicineGuidelinesAcceptedAt?: string };
  profilePhoto?: Asset;
  ratingSummary?: { averageRating?: number; totalReviews?: number };
  verificationStatus: "pending" | "under_review" | "verified" | "rejected";
  verificationNotes?: string;
  status: "active" | "inactive" | "suspended";
  statusReason?: string;
  isFeatured?: boolean;
  submittedForVerificationAt?: string;
  verifiedAt?: string;
  userId?: string;
  payoutDetails?: {
    accountHolderName?: string;
    bankName?: string;
    branchName?: string;
    accountNumberMasked?: string;
    accountType?: string;
    ifscCode?: string;
    upiId?: string;
    gstNumber?: string;
    verificationStatus?: string;
  };
  profileCompletion: { percentage: number; missingFields: string[] };
  createdAt: string;
  updatedAt: string;
};

export type DoctorProfileInput = Record<string, unknown>;

export const PROFILE_ASSET_SLOTS = ["profile-photo", "cover-photo", "signature", "stamp"] as const;
export type ProfileAssetSlot = (typeof PROFILE_ASSET_SLOTS)[number];
export const IMAGE_UPLOAD = { maxBytes: 5 * 1024 * 1024, accept: "image/jpeg,image/png,image/webp,image/gif,image/avif" } as const;
export const DOCUMENT_UPLOAD = { maxBytes: 10 * 1024 * 1024, accept: "image/jpeg,image/png,image/webp,application/pdf" } as const;

/** The doctor's own profile (health-backend /api/doctor/profile/me). */
export const doctorProfileApi = baseApi.injectEndpoints({
  // Dev hot reload re-runs this file; let the new definitions replace the old ones.
  overrideExisting: process.env.NODE_ENV === "development",
  endpoints: (build) => ({
    myDoctorProfile: build.query<DoctorProfile, void>({
      query: () => "/doctor/profile/me",
      transformResponse: (res: ApiEnvelope<DoctorProfile>) => res.data,
      providesTags: ["DoctorProfile"],
    }),
    createDoctorProfile: build.mutation<DoctorProfile, DoctorProfileInput>({
      query: (body) => ({ url: "/doctor/profile/me", method: "POST", body }),
      transformResponse: (res: ApiEnvelope<DoctorProfile>) => res.data,
      invalidatesTags: ["DoctorProfile"],
    }),
    updateDoctorProfile: build.mutation<DoctorProfile, DoctorProfileInput>({
      query: (body) => ({ url: "/doctor/profile/me", method: "PATCH", body }),
      transformResponse: (res: ApiEnvelope<DoctorProfile>) => res.data,
      invalidatesTags: ["DoctorProfile"],
    }),
    submitForVerification: build.mutation<DoctorProfile, void>({
      query: () => ({ url: "/doctor/profile/me/verification/submit", method: "POST" }),
      transformResponse: (res: ApiEnvelope<DoctorProfile>) => res.data,
      invalidatesTags: ["DoctorProfile"],
    }),
    setProfileAsset: build.mutation<unknown, { slot: ProfileAssetSlot; file: File }>({
      query: ({ slot, file }) => {
        const body = new FormData();
        body.append("file", file);
        return { url: `/doctor/profile/me/files/${slot}`, method: "PUT", body };
      },
      invalidatesTags: ["DoctorProfile"],
    }),
    removeProfileAsset: build.mutation<unknown, ProfileAssetSlot>({
      query: (slot) => ({ url: `/doctor/profile/me/files/${slot}`, method: "DELETE" }),
      invalidatesTags: ["DoctorProfile"],
    }),
    setItemDocument: build.mutation<unknown, { section: "registrations" | "qualifications"; itemId: string; file: File }>({
      query: ({ section, itemId, file }) => {
        const body = new FormData();
        body.append("file", file);
        return { url: `/doctor/profile/me/${section}/${encodeURIComponent(itemId)}/document`, method: "PUT", body };
      },
      invalidatesTags: ["DoctorProfile"],
    }),
  }),
});

export const {
  useMyDoctorProfileQuery,
  useCreateDoctorProfileMutation,
  useUpdateDoctorProfileMutation,
  useSubmitForVerificationMutation,
  useSetProfileAssetMutation,
  useRemoveProfileAssetMutation,
  useSetItemDocumentMutation,
} = doctorProfileApi;
