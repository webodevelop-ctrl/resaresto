import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Set by the Dockerfile only: `npm start` does not support this output.
  output: process.env.NEXT_OUTPUT === "standalone" ? "standalone" : undefined,
};

export default nextConfig;
