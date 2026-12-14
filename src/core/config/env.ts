/** Public runtime configuration. Never put secrets here: NEXT_PUBLIC_* values ship to the browser. */
export const env = {
  /** Same-origin path proxied to health-backend (see next.config.ts). */
  apiBaseUrl: "/api/backend",
  /** Same-origin path proxied to the backend's root route (see next.config.ts). */
  keepAliveUrl: "/api/keep-alive",
  googleClientId: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID?.trim() ?? "",
  requestTimeoutMs: 30_000,
} as const;
