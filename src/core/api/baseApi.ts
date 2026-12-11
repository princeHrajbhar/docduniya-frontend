import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithReauth } from "./baseQuery";

/**
 * The single RTK Query API. Feature modules add their endpoints with `baseApi.injectEndpoints`
 * so each module owns its API code and is only bundled where it is used.
 */
export const baseApi = createApi({
  reducerPath: "api",
  baseQuery: baseQueryWithReauth,
  tagTypes: [
    "Me",
    "MySessions",
    "User",
    "UserSessions",
    "Role",
    "IpBlock",
    "File",
    "DoctorProfile",
    "DoctorAppointment",
    "DoctorReview",
    "PatientProfile",
    "Organization",
    "OrganizationBrowse",
    "Membership",
    "Schedule",
    "Slots",
    "Appointment",
    "Diagnosis",
    "DiagnosisHistory",
    "AdminDoctor",
    "AdminPatient",
    "Review",
    "MyReview",
  ],
  // Data for signed-in areas should not linger long once unused.
  keepUnusedDataFor: 60,
  refetchOnReconnect: true,
  endpoints: () => ({}),
});
