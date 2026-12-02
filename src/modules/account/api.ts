import { api, unwrapData, type Envelope } from "@/shared/api/baseApi";
import type { Me, UserSession } from "./types";

export const accountApi = api.injectEndpoints({
  endpoints: (build) => ({
    getMe: build.query<Me, void>({ query: () => "auth/me", transformResponse: unwrapData<Me>, providesTags: ["Account"] }),
    getMySessions: build.query<UserSession[], void>({
      query: () => "auth/sessions",
      transformResponse: (response: Envelope<{ sessions: UserSession[] }>) => response.data.sessions,
      providesTags: ["Account"],
    }),
    changePassword: build.mutation<unknown, Record<string, string>>({
      query: (body) => ({ url: "auth/change-password", method: "POST", body }),
      invalidatesTags: ["Account"],
    }),
    logoutAll: build.mutation<unknown, void>({ query: () => ({ url: "auth/logout-all", method: "POST" }) }),
  }),
});

export const { useGetMeQuery, useGetMySessionsQuery, useChangePasswordMutation, useLogoutAllMutation } = accountApi;
