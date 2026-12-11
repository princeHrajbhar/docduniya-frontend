import { baseApi } from "@/core/api/baseApi";
import type { ApiEnvelope } from "@/core/api/types";

type Entry = Record<string, unknown>;

export type PatientProfile = {
  id: string;
  patientCode?: string;
  salutation?: string;
  firstName: string;
  middleName?: string;
  lastName?: string;
  fullName: string;
  gender: string;
  dateOfBirth: string;
  age: number | null;
  bmi: number | null;
  phone: string;
  email?: string;
  bloodGroup?: string;
  heightCm?: number;
  weightKg?: number;
  profilePhoto: { url?: string } | null;
  allergies: Entry[];
  chronicConditions: Entry[];
  currentMedications: Entry[];
  emergencyContacts: Entry[];
  insurancePolicies: Entry[];
  profileCompletion: { percentage: number; missingFields: string[] };
  status?: string;
  createdAt: string;
  updatedAt: string;
  [key: string]: unknown;
};

/** The patient's own profile (health-backend /api/patient/profile/me). */
export const patientProfileApi = baseApi.injectEndpoints({
  // Dev hot reload re-runs this file; let the new definitions replace the old ones.
  overrideExisting: process.env.NODE_ENV === "development",
  endpoints: (build) => ({
    myPatientProfile: build.query<PatientProfile, void>({
      query: () => "/patient/profile/me",
      transformResponse: (res: ApiEnvelope<PatientProfile>) => res.data,
      providesTags: ["PatientProfile"],
    }),
    createPatientProfile: build.mutation<PatientProfile, Record<string, unknown>>({
      query: (body) => ({ url: "/patient/profile/me", method: "POST", body }),
      transformResponse: (res: ApiEnvelope<PatientProfile>) => res.data,
      invalidatesTags: ["PatientProfile"],
    }),
    updatePatientProfile: build.mutation<PatientProfile, Record<string, unknown>>({
      query: (body) => ({ url: "/patient/profile/me", method: "PATCH", body }),
      transformResponse: (res: ApiEnvelope<PatientProfile>) => res.data,
      // Write the fresh profile straight into the cache: no refetch round-trip.
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(patientProfileApi.util.upsertQueryData("myPatientProfile", undefined, data));
        } catch {
          /* the caller shows the error */
        }
      },
    }),
    setPatientPhoto: build.mutation<unknown, File>({
      query: (file) => {
        const body = new FormData();
        body.append("photo", file);
        return { url: "/patient/profile/me/photo", method: "PUT", body };
      },
      invalidatesTags: ["PatientProfile"],
    }),
    removePatientPhoto: build.mutation<unknown, void>({
      query: () => ({ url: "/patient/profile/me/photo", method: "DELETE" }),
      invalidatesTags: ["PatientProfile"],
    }),
  }),
});

export const {
  useMyPatientProfileQuery,
  useCreatePatientProfileMutation,
  useUpdatePatientProfileMutation,
  useSetPatientPhotoMutation,
  useRemovePatientPhotoMutation,
} = patientProfileApi;
