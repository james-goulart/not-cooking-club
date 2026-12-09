import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Playwright addresses the dev server as 127.0.0.1. Next blocks that host's dev assets unless it is listed.
  allowedDevOrigins: ["127.0.0.1"],
  // Cloud Run serves the Node server. The Cloudflare Worker build leaves this unset.
  ...(process.env.CLOUD_RUN === "1" ? { output: "standalone" as const } : {}),
  async headers() {
    return [
      {
        source: "/ncc-wordmark.webp",
        headers: [{ key: "Cache-Control", value: "public, max-age=604800" }],
      },
      {
        source: "/catalogue/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=604800" }],
      },
    ];
  },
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

if (process.env.CLOUD_RUN !== "1") {
  initOpenNextCloudflareForDev();
}
