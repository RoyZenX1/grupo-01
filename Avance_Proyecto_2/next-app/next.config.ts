import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: false,
  allowedDevOrigins: ["localhost", "127.0.0.1", "192.168.1.35"],
  turbopack: {
    root: process.cwd(),
  },
};

export default nextConfig;
