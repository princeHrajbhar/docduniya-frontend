/** Public runtime configuration. Never put secrets here: NEXT_PUBLIC_* values ship to the browser. */
export const env = {
  /** Same-origin path proxied to health-backend (see next.config.ts). */
  apiBaseUrl: "/api/backend",
  googleClientId: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID?.trim() ?? "",
  requestTimeoutMs: 30_000,
} as const;
