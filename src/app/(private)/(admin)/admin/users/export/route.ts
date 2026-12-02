import { NextResponse, type NextRequest } from "next/server";
import { ACCESS_COOKIE, apiBaseUrl } from "@/shared/lib/session-core";

/** Streams the backend's XLSX export; the access token never reaches the browser. */
export async function GET(request: NextRequest) {
  const token = request.cookies.get(ACCESS_COOKIE)?.value;
  if (!token) return NextResponse.redirect(new URL("/login/admin", request.url));

  const res = await fetch(`${apiBaseUrl()}/user/export`, { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" }).catch(() => null);
  if (!res?.ok) return new NextResponse("The export could not be created.", { status: res?.status ?? 502 });

  return new NextResponse(res.body, {
    headers: {
      "Content-Type": res.headers.get("content-type") ?? "application/octet-stream",
      "Content-Disposition": `attachment; filename="docduniya-users-${new Date().toISOString().slice(0, 10)}.xlsx"`,
    },
  });
}
