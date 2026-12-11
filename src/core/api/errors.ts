import type { FetchBaseQueryError } from "@reduxjs/toolkit/query";

/** One error shape for the whole app, whatever went wrong. */
export type AppError = {
  /** HTTP status, or 0 when the request never got a response. */
  status: number;
  /** Backend error code (e.g. INVALID_CREDENTIALS) or a client code (NETWORK_ERROR, TIMEOUT…). */
  code: string;
  /** Message that is safe to show to the user. */
  message: string;
  details?: unknown;
};

type BackendErrorBody = { code?: unknown; message?: unknown; details?: unknown };

/** Friendly copy for codes whose backend message is too technical or missing. */
const MESSAGES_BY_CODE: Record<string, string> = {
  NETWORK_ERROR: "Can't reach the server. Check your internet connection and try again.",
  TIMEOUT: "The server took too long to respond. Please try again.",
  PARSING_ERROR: "The server sent an unexpected response. Please try again.",
  CROSS_SITE_REQUEST_BLOCKED: "This request was blocked for your security. Reload the page and try again.",
  UNSAFE_REQUEST_SHAPE: "The request contained invalid data and was rejected.",
  INTERNAL: "Something went wrong on our side. Please try again in a moment.",
};

/**
 * Session problems. Only used for 401s: the backend reuses TOKEN_INVALID / TOKEN_EXPIRED with
 * status 400 for password-reset links, and those need the backend's own message.
 */
const SESSION_MESSAGES: Record<string, string> = {
  TOKEN_EXPIRED: "Your session has expired. Please sign in again.",
  TOKEN_INVALID: "Your session is no longer valid. Please sign in again.",
  SESSION_NOT_FOUND: "You were signed out. Please sign in again.",
};

const MESSAGES_BY_STATUS: Record<number, string> = {
  401: "Please sign in to continue.",
  403: "You don't have permission to do that.",
  404: "We couldn't find what you were looking for.",
  409: "This conflicts with existing data. Refresh and try again.",
  413: "The file is too large.",
  429: "Too many attempts. Please wait a moment and try again.",
};

/** Codes whose backend message is precise and safe to show as-is. */
const TRUSTED_MESSAGE_STATUSES = new Set([400, 401, 403, 404, 409, 410, 413, 422, 429]);

function isFetchBaseQueryError(error: unknown): error is FetchBaseQueryError {
  return typeof error === "object" && error !== null && "status" in error;
}

export function isAppError(error: unknown): error is AppError {
  return (
    typeof error === "object" &&
    error !== null &&
    typeof (error as AppError).status === "number" &&
    typeof (error as AppError).code === "string" &&
    typeof (error as AppError).message === "string"
  );
}

/** Converts any RTK Query / fetch error into an AppError. */
export function toAppError(error: unknown): AppError {
  if (isAppError(error)) return error;

  if (isFetchBaseQueryError(error)) {
    if (error.status === "FETCH_ERROR") return make(0, "NETWORK_ERROR");
    if (error.status === "TIMEOUT_ERROR") return make(0, "TIMEOUT");
    if (error.status === "PARSING_ERROR") {
      // Proxies / gateways answer with HTML when the backend is down.
      const status = error.originalStatus;
      return status >= 500 ? make(status, "BACKEND_UNAVAILABLE", "The service is temporarily unavailable. Please try again shortly.") : make(status, "PARSING_ERROR");
    }
    if (error.status === "CUSTOM_ERROR") return make(0, "CLIENT_ERROR", error.error);

    const status = error.status;
    const body = (error.data ?? {}) as BackendErrorBody;
    const code = typeof body.code === "string" ? body.code : `HTTP_${status}`;
    const backendMessage = typeof body.message === "string" ? body.message.trim() : "";
    return {
      status,
      code,
      message: pickMessage(status, code, backendMessage),
      ...(body.details !== undefined ? { details: body.details } : {}),
    };
  }

  if (error instanceof Error) return make(0, "CLIENT_ERROR", error.message);
  return make(0, "UNKNOWN", "Something went wrong. Please try again.");
}

function pickMessage(status: number, code: string, backendMessage: string): string {
  if (status === 401 && SESSION_MESSAGES[code]) return SESSION_MESSAGES[code];
  if (MESSAGES_BY_CODE[code]) return MESSAGES_BY_CODE[code];
  if (status >= 500) return status === 502 || status === 503 || status === 504
    ? "The service is temporarily unavailable. Please try again shortly."
    : MESSAGES_BY_CODE.INTERNAL;
  if (backendMessage && TRUSTED_MESSAGE_STATUSES.has(status)) return backendMessage;
  return MESSAGES_BY_STATUS[status] ?? "Something went wrong. Please try again.";
}

function make(status: number, code: string, message?: string): AppError {
  return { status, code, message: message ?? MESSAGES_BY_CODE[code] ?? "Something went wrong. Please try again." };
}

/** Message for any thrown value: use in catch blocks and toasts. */
export function errorMessage(error: unknown): string {
  return toAppError(error).message;
}

export function hasCode(error: unknown, ...codes: string[]): boolean {
  return codes.includes(toAppError(error).code);
}

/** True for "this resource doesn't exist (yet)", e.g. a profile that hasn't been created. */
export function isNotFound(error: unknown): boolean {
  return toAppError(error).status === 404;
}
