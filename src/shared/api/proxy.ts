import "server-only";

import { NextResponse, type NextRequest } from "next/server";
import { ACCESS_COOKIE, apiBaseUrl } from "@/shared/lib/session-core";

/**
 * Forwards a browser request to docduniya-backend, adding the access token from the
 * httpOnly cookie so tokens never reach client JavaScript. `src/proxy.ts` has already
 * refreshed an expired token by the time this runs.
 */

/** Sign-in routes answer with tokens, so only server actions may call them. */
const SERVER_ONLY_AUTH = new Set(["login", "google", "refresh", "logout", "register", "verify-otp", "reset-password"]);

const fail = (status: number, code: string, message: string) => NextResponse.json({ success: false, code, message }, { status });

function sameOrigin(request: NextRequest) {
  const site = request.headers.get("sec-fetch-site");
  if (site) return site === "same-origin";
  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  return !origin || new URL(origin).host === host;
}

export async function forwardToBackend(request: NextRequest, path: string[]) {
  if (path.some((part) => part === "." || part === ".." || part.includes("/"))) return fail(400, "BAD_REQUEST", "Invalid path");
  if (path[0] === "auth" && path.slice(1).some((part) => SERVER_ONLY_AUTH.has(part.toLowerCase()))) return fail(404, "BAD_REQUEST", "Route not found");

  const mutating = request.method !== "GET";
  if (mutating && !sameOrigin(request)) return fail(403, "FORBIDDEN", "Cross-site requests are not allowed");

  const token = request.cookies.get(ACCESS_COOKIE)?.value;
  if (!token) return fail(401, "TOKEN_INVALID", "Your session has ended. Please sign in again.");

  const headers = new Headers({ Accept: "application/json", Authorization: `Bearer ${token}` });
  for (const name of ["content-type", "user-agent", "x-forwarded-for"]) {
    const value = request.headers.get(name);
    if (value) headers.set(name, value);
  }
  if (mutating) headers.set("Idempotency-Key", crypto.randomUUID().replaceAll("-", ""));

  const body = mutating ? await request.arrayBuffer() : undefined;
  const url = `${apiBaseUrl()}/${path.map(encodeURIComponent).join("/")}${request.nextUrl.search}`;
  const response = await fetch(url, { method: request.method, headers, body: body?.byteLength ? body : undefined, cache: "no-store" }).catch(() => null);
  if (!response) return fail(503, "API_UNREACHABLE", "We couldn't reach DocDuniya's servers.");

  return new NextResponse(response.status === 204 ? null : response.body, {
    status: response.status,
    headers: { "Content-Type": response.headers.get("content-type") ?? "application/json", "Cache-Control": "no-store" },
  });
}
