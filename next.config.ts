import type { NextConfig } from "next";

const server = (process.env.SERVER_URL || "http://localhost:5000").replace(/\/$/, "");

const config: NextConfig = {
  // Same-origin proxy to the Express API: no CORS issues in production.
  async rewrites() {
    return [{ source: "/backend/:path*", destination: `${server}/api/v1/:path*` }];
  },
};
export default config;
