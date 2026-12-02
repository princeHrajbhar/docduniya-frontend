import { createApi, fetchBaseQuery, type BaseQueryFn, type FetchArgs } from "@reduxjs/toolkit/query/react";
import { ApiError, friendlyMessage } from "@/shared/lib/api/errors";

/**
 * The one RTK Query API of the app. Each module adds its own endpoints with
 * `api.injectEndpoints` in `modules/<name>/api.ts`.
 */

export type Envelope<T> = {
  data: T;
  message?: string;
  pagination?: { page: number; limit: number; total?: number; totalItems?: number };
  [extra: string]: unknown;
};

export type ApiFailure = { status: number; code: string; message: string };

export const TAGS = ["Account", "User", "Role", "IpBlock", "Asset", "Doctor", "Organization", "Membership", "Patient", "Review", "Appointment", "Schedule", "Record"] as const;

const SESSION_ENDED = new Set(["TOKEN_INVALID", "TOKEN_EXPIRED", "SESSION_NOT_FOUND"]);

const raw = fetchBaseQuery({ baseUrl: "/api/backend" });

const baseQuery: BaseQueryFn<string | FetchArgs, unknown, ApiFailure> = async (args, queryApi, extra) => {
  const result = await raw(args, queryApi, extra);
  if (!result.error) return { data: result.data };

  const status = typeof result.error.status === "number" ? result.error.status : 503;
  const body = ("data" in result.error ? result.error.data : undefined) as { code?: string; message?: string } | undefined;
  const code = body?.code ?? (status === 503 ? "API_UNREACHABLE" : `HTTP_${status}`);
  // A full load on purpose: it clears the cookies and throws away the store.
  // eslint-disable-next-line @next/next/no-location-assign-relative-destination
  if (status === 401 && SESSION_ENDED.has(code)) window.location.assign("/session-expired");
  return { error: { status, code, message: friendlyMessage(new ApiError(status, code, body?.message ?? "Request failed")) } };
};

export const api = createApi({ reducerPath: "api", baseQuery, tagTypes: TAGS, endpoints: () => ({}) });

// ── Helpers shared by the module APIs ──────────────────────────────────────

/** The `data` of a response. */
export const unwrapData = <T>(response: Envelope<T>) => response.data;

export type Paged<T> = { items: T[]; total: number; raw: Record<string, unknown> };

export const unwrapPage = <T>(response: Envelope<T[]>): Paged<T> => ({
  items: response.data,
  total: response.pagination?.total ?? response.pagination?.totalItems ?? response.data.length,
  raw: response,
});

export type Params = Record<string, string | number | boolean | undefined | null>;

/** Blank values are left out: the backend's validators reject empty strings. */
export const clean = (params: Params = {}) =>
  Object.fromEntries(Object.entries(params).filter(([, value]) => value !== undefined && value !== null && value !== "")) as Record<string, string>;

export const errorText = (error: unknown) => (error as Partial<ApiFailure> | undefined)?.message ?? "Something went wrong. Please try again.";
