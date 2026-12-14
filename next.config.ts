import type { NextConfig } from "next";

/**
 * The browser only ever talks to this app's origin. `/api/backend/*` is proxied to
 * health-backend, so its httpOnly auth cookies are first-party and never readable by JS.
 */
const LOCAL_BACKEND = "http://localhost:5001/api";
const LIVE_BACKEND = "https://docduniya-backend.onrender.com/api";
const isDev = process.env.NODE_ENV !== "production";
const backendApiUrl = resolveBackendApiUrl();

/** BACKEND_API_URL wins; otherwise the local backend in development and the live one in production. */
function resolveBackendApiUrl(): string {
  const configured = process.env.BACKEND_API_URL?.trim().replace(/\/+$/, "");
  // Vercel cannot reach localhost, so a development value copied into its settings is ignored.
  const unreachable = Boolean(process.env.VERCEL) && /^https?:\/\/(localhost|127\.0\.0\.1)(:|\/|$)/.test(configured ?? "");
  if (configured && !unreachable) return configured;
  return isDev ? LOCAL_BACKEND : LIVE_BACKEND;
}

const contentSecurityPolicy = [
  "default-src 'self'",
  // Next.js needs inline scripts for hydration; eval only in development (React Refresh).
  `script-src 'self' 'unsafe-inline' https://accounts.google.com${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline' https://accounts.google.com",
  // Signed S3 URLs for files and profile photos.
  "img-src 'self' data: blob: https:",
  "media-src 'self' blob: https:",
  "font-src 'self' data:",
  `connect-src 'self' https://accounts.google.com${isDev ? " ws: wss:" : ""}`,
  "frame-src https://accounts.google.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  ...(isDev ? [] : ["upgrade-insecure-requests"]),
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: contentSecurityPolicy },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin-allow-popups" },
  ...(isDev ? [] : [{ key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" }]),
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async rewrites() {
    return [
      { source: "/api/backend/:path*", destination: `${backendApiUrl}/:path*` },
      // The backend's root "Server is up" route, pinged by BackendKeepAlive.
      { source: "/api/keep-alive", destination: new URL("/", backendApiUrl).href },
    ];
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      // Signed-in pages must never be cached by shared caches.
      {
        source: "/:portal(admin|doctor|patient|account)/:path*",
        headers: [{ key: "Cache-Control", value: "private, no-store" }],
      },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
