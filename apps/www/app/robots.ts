import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site/install";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/dev/", "/api/", "/pro/confirm"] },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
