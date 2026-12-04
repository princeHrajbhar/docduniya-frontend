import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  distDir: process.env.FRONTEND_BUILD_DIR || ".next",
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  async redirects() {
    return [
      { source: "/patient/dashboard", destination: "/patient/profile", permanent: false },
      // The backend has no emailed-code admin sign-in yet, which /administrator/login relies on.
      { source: "/administrator/login", destination: "/login/admin", permanent: false },
    ];
  },
  experimental: {
    // Certificates and photos are uploaded through server actions (backend limit: 10 MB).
    serverActions: { bodySizeLimit: "11mb" },
    proxyClientMaxBodySize: "11mb",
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
