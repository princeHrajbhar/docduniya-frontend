import { NextResponse, type NextRequest } from "next/server";

/**
 * Optimistic route protection. It only checks that a session cookie exists, so signed-out
 * visitors are sent to the right login without rendering protected pages. The real checks
 * (valid session, role, permissions) are done by health-backend on every API call and by the
 * client-side AuthGate. Keep this file free of shared modules (it runs separately).
 */
const PORTAL_PREFIXES = ["admin", "doctor", "patient"] as const;

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const hasSession = Boolean(request.cookies.get("accessToken")?.value || request.cookies.get("refreshToken")?.value);
  if (hasSession) return NextResponse.next();

  const segment = pathname.split("/")[1];
  const portal = (PORTAL_PREFIXES as readonly string[]).includes(segment) ? segment : "patient";
  const login = new URL(`/login/${portal}`, request.url);
  login.searchParams.set("next", `${pathname}${search}`);
  return NextResponse.redirect(login);
}

export const config = {
  matcher: ["/admin/:path*", "/doctor/:path*", "/patient/:path*", "/account/:path*"],
};
