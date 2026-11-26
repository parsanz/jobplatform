import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Lets a shareable production build live next to the dev server's .next folder.
  distDir: process.env.NEXT_DIST_DIR || ".next",
  // The e2e folder needs @playwright/test, which is not installed yet; demo builds skip that check.
  typescript: { ignoreBuildErrors: process.env.SHARE_BUILD === "true" },
  eslint: { ignoreDuringBuilds: process.env.SHARE_BUILD === "true" },
};

export default nextConfig;
