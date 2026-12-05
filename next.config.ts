import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Playwright addresses the dev server as 127.0.0.1. Next blocks that host's dev assets unless it is listed.
  allowedDevOrigins: ["127.0.0.1"],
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

import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";

initOpenNextCloudflareForDev();
