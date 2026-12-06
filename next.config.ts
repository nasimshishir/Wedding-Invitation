import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  distDir: process.env.WEDDING_BUILD_DIR || ".next",
  devIndicators: false,
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
