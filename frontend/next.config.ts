import type { NextConfig } from "next";

/** Where `/api/*` is proxied to. Docker: http://backend:4000 (set in docker-compose.yml). */
const API_PROXY_TARGET = (process.env.API_PROXY_TARGET ?? "http://localhost:4000").replace(/\/$/, "");

const nextConfig: NextConfig = {
  /**
   * The browser only ever calls same-origin `/api/*` (RTK Query baseUrl), so the backend's
   * session cookie is first-party for the site and `proxy.ts` can see it.
   */
  async rewrites() {
    return [{ source: "/api/:path*", destination: `${API_PROXY_TARGET}/api/:path*` }];
  },
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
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
