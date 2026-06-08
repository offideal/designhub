import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Strict mode for React
  reactStrictMode: true,

  // Future: allow Google Drive image domains
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "drive.google.com",
      },
      {
        protocol: "https",
        hostname: "lh3.googleusercontent.com",
      },
    ],
  },

  // Experimental: server actions are stable in Next.js 15
  experimental: {
    serverActions: {
      bodySizeLimit: "10mb",
    },
  },
};

export default nextConfig;
