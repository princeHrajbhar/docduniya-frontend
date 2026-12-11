import { fetchBaseQuery, type BaseQueryApi, type BaseQueryFn, type FetchArgs } from "@reduxjs/toolkit/query/react";
import { env } from "../config/env";
import { sessionExpired } from "../auth/session.events";
import { toAppError, type AppError } from "./errors";

const rawBaseQuery = fetchBaseQuery({
  baseUrl: env.apiBaseUrl,
  // Auth lives in httpOnly cookies set by the backend; JS never sees or stores tokens.
  credentials: "include",
  timeout: env.requestTimeoutMs,
  prepareHeaders(headers) {
    headers.set("X-Requested-With", "XMLHttpRequest");
    if (!headers.has("Accept")) headers.set("Accept", "application/json");
    return headers;
  },
});

/** Requests that must never trigger a token refresh (they are the auth flow itself). */
const NO_REFRESH = [/^\/auth\/(patient|doctor|admin)\/(login|register|google)$/, /^\/auth\/(refresh|logout|verify-otp|resend-otp|forgot-password|reset-password)$/];
const REFRESHABLE_CODES = new Set(["TOKEN_EXPIRED", "TOKEN_INVALID"]);

function urlOf(args: string | FetchArgs): string {
  return (typeof args === "string" ? args : args.url).split("?")[0];
}

/**
 * Single-flight refresh. health-backend rotates refresh tokens and treats a reused token as
 * theft, so concurrent 401s must share one refresh call instead of racing.
 */
let refreshInFlight: Promise<boolean> | null = null;

function refreshSession(api: BaseQueryApi, extraOptions: object): Promise<boolean> {
  refreshInFlight ??= Promise.resolve(rawBaseQuery({ url: "/auth/refresh", method: "POST" }, api, extraOptions))
    .then((result) => !result.error)
    .catch(() => false)
    .finally(() => {
      refreshInFlight = null;
    });
  return refreshInFlight;
}

/** Base query used by the whole app: normalised errors + transparent session refresh. */
export const baseQueryWithReauth: BaseQueryFn<string | FetchArgs, unknown, AppError> = async (args, api, extraOptions) => {
  // Wait for a refresh that is already running so this request uses the new cookies.
  if (refreshInFlight) await refreshInFlight;

  let result = await rawBaseQuery(args, api, extraOptions);

  if (result.error && result.error.status === 401 && !NO_REFRESH.some((re) => re.test(urlOf(args)))) {
    const code = toAppError(result.error).code;
    if (REFRESHABLE_CODES.has(code)) {
      const refreshed = await refreshSession(api, extraOptions);
      if (refreshed) {
        result = await rawBaseQuery(args, api, extraOptions);
      } else {
        api.dispatch(sessionExpired());
      }
    } else if (code === "SESSION_NOT_FOUND") {
      // Session revoked (logout elsewhere, password reset, admin action): no refresh possible.
      api.dispatch(sessionExpired());
    }
  }

  if (result.error) return { error: withRetryAfter(toAppError(result.error), result.meta?.response), meta: result.meta };
  return { data: result.data, meta: result.meta };
};

/** Rate-limited (429): say how long to wait, from the backend's Retry-After header. */
function withRetryAfter(error: AppError, response: Response | undefined): AppError {
  if (error.status !== 429 || !response) return error;
  const seconds = Number(response.headers.get("retry-after"));
  if (!Number.isFinite(seconds) || seconds <= 0) return error;
  const wait = seconds < 60 ? `${Math.ceil(seconds)} seconds` : `${Math.ceil(seconds / 60)} minute${seconds > 60 ? "s" : ""}`;
  // OTP cooldowns already explain themselves; generic limiter messages don't say how long.
  const message = error.code === "RATE_LIMIT_EXCEEDED" ? `Too many attempts. Please try again in ${wait}.` : error.message;
  return { ...error, message, details: { ...(typeof error.details === "object" ? error.details : {}), retryAfterSeconds: seconds } };
}
