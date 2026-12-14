import type { NextConfig } from "next";

const config: NextConfig = { devIndicators: false, outputFileTracingRoot: process.cwd(), images: { unoptimized: true } };
export default config;
