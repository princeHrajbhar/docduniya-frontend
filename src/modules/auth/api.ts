import { baseApi } from "@/core/api/baseApi";
import type { ApiEnvelope, ApiMessage } from "@/core/api/types";
import type { Portal, SignupPortal } from "@/core/auth/portals";
import { userLoaded } from "@/core/auth/sessionSlice";
import type { CurrentUser } from "@/core/auth/types";

export type LoginResult = { role: string; portal: Portal };
export type ActiveSession = { id: string; userAgent?: string; ip?: string; lastUsedAt?: string; createdAt: string };
export type OtpType = "REGISTER" | "RESET_PASSWORD";

/** Auth endpoints (health-backend /api/auth). */
export const authApi = baseApi.injectEndpoints({
  // Dev hot reload re-runs this file; let the new definitions replace the old ones.
  overrideExisting: process.env.NODE_ENV === "development",
  endpoints: (build) => ({
    me: build.query<CurrentUser, void>({
      query: () => "/auth/me",
      transformResponse: (res: ApiEnvelope<CurrentUser>) => res.data,
      providesTags: ["Me"],
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(userLoaded(data));
        } catch {
          // Errors (401 etc.) are handled by the base query and the AuthGate.
        }
      },
    }),

    login: build.mutation<ApiEnvelope<LoginResult>, { portal: Portal; email: string; password: string }>({
      // The response also contains an access token for bearer clients; this app relies on the
      // httpOnly cookie instead and never reads or stores it.
      query: ({ portal, ...body }) => ({ url: `/auth/${portal}/login`, method: "POST", body }),
      transformResponse: (res: ApiEnvelope<LoginResult & { accessToken?: string }>) => ({
        ...res,
        data: { role: res.data.role, portal: res.data.portal },
      }),
    }),

    googleLogin: build.mutation<ApiEnvelope<LoginResult>, { portal: Portal; credential: string }>({
      query: ({ portal, credential }) => ({ url: `/auth/${portal}/google`, method: "POST", body: { credential } }),
      transformResponse: (res: ApiEnvelope<LoginResult & { accessToken?: string }>) => ({
        ...res,
        data: { role: res.data.role, portal: res.data.portal },
      }),
    }),

    register: build.mutation<ApiEnvelope<{ email: string; role: string }>, { portal: SignupPortal; email: string; password: string }>({
      query: ({ portal, ...body }) => ({ url: `/auth/${portal}/register`, method: "POST", body }),
    }),

    verifyOtp: build.mutation<ApiEnvelope<{ email: string; isVerified: boolean }>, { email: string; otp: string }>({
      query: (body) => ({ url: "/auth/verify-otp", method: "POST", body }),
    }),

    resendOtp: build.mutation<ApiMessage, { email: string; type: OtpType }>({
      query: (body) => ({ url: "/auth/resend-otp", method: "POST", body }),
    }),

    forgotPassword: build.mutation<ApiMessage, { email: string }>({
      query: (body) => ({ url: "/auth/forgot-password", method: "POST", body }),
    }),

    resetPassword: build.mutation<ApiMessage, { token: string; email: string; newPassword: string }>({
      query: (body) => ({ url: "/auth/reset-password", method: "POST", body }),
    }),

    changePassword: build.mutation<ApiMessage, { currentPassword: string; newPassword: string; confirmPassword: string }>({
      query: (body) => ({ url: "/auth/change-password", method: "POST", body }),
      invalidatesTags: ["Me", "MySessions"],
    }),

    logout: build.mutation<ApiMessage, void>({
      query: () => ({ url: "/auth/logout", method: "POST" }),
    }),

    logoutAll: build.mutation<ApiMessage, void>({
      query: () => ({ url: "/auth/logout-all", method: "POST" }),
    }),

    mySessions: build.query<ActiveSession[], void>({
      query: () => "/auth/sessions",
      transformResponse: (res: ApiEnvelope<{ sessions: ActiveSession[] }>) => res.data.sessions,
      providesTags: ["MySessions"],
    }),
  }),
});

export const {
  useMeQuery,
  useLoginMutation,
  useGoogleLoginMutation,
  useRegisterMutation,
  useVerifyOtpMutation,
  useResendOtpMutation,
  useForgotPasswordMutation,
  useResetPasswordMutation,
  useChangePasswordMutation,
  useLogoutMutation,
  useLogoutAllMutation,
  useMySessionsQuery,
} = authApi;
