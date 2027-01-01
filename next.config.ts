import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // One root layout per language: the 404 page needs a file of its own.
  experimental: { globalNotFound: true },
  // /api/health compares these files with the migrations applied.
  outputFileTracingIncludes: { "/api/health": ["./migrations/*.sql"] },
  // Set by the Dockerfile only: `npm start` does not support this output.
  output: process.env.NEXT_OUTPUT === "standalone" ? "standalone" : undefined,
};

export default nextConfig;
