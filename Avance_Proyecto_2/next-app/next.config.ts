import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: false,
  allowedDevOrigins: [
    "localhost",
    "127.0.0.1",
    "192.168.1.35",
    "10.210.198.214",
  ],
  turbopack: {
    root: process.cwd(),
  },
};

export default nextConfig;
