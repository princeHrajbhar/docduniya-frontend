import type { NextRequest } from "next/server";
import { forwardToBackend } from "@/shared/api/proxy";

/** Same-origin gateway used by RTK Query. See shared/api/proxy.ts. */
const handler = async (request: NextRequest, context: RouteContext<"/api/backend/[...path]">) =>
  forwardToBackend(request, (await context.params).path);

export { handler as GET, handler as POST, handler as PUT, handler as PATCH, handler as DELETE };
