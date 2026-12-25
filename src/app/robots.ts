import type { MetadataRoute } from "next";
import { REVA_PROFILE } from "@/data/portfolio";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
    },
    sitemap: `${REVA_PROFILE.siteUrl}/sitemap.xml`,
  };
}
