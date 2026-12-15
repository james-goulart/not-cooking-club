import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/env.public";

export default function robots(): MetadataRoute.Robots {
  const siteUrl = getSiteUrl().replace(/\/$/, "");
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/api/", "/auth/", "/cart", "/checkout", "/dev/"],
    },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
