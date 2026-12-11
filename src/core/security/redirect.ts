import { portalOfPath, type Portal } from "../auth/portals";

/**
 * Returns `next` only when it is a same-origin path inside the given portal; otherwise the
 * fallback. Prevents open redirects (`//evil.com`, `/\\evil.com`, `https://…`) and sending a
 * user into another portal's area.
 */
export function safeNextPath(next: string | null | undefined, portal: Portal, fallback: string): string {
  if (!next || typeof next !== "string") return fallback;
  if (!next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) return fallback;
  if (/[\u0000-\u001f]/.test(next)) return fallback;
  try {
    const url = new URL(next, "http://local.invalid");
    if (url.origin !== "http://local.invalid") return fallback;
    if (portalOfPath(url.pathname) !== portal) return fallback;
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return fallback;
  }
}
