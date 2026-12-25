import type { MetadataRoute } from "next";
import { PORTFOLIO_PROJECTS, REVA_PROFILE } from "@/data/portfolio";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const projectUrls: MetadataRoute.Sitemap = PORTFOLIO_PROJECTS.map((p) => ({
    url: `${REVA_PROFILE.siteUrl}/projects/${p.slug}`,
    lastModified: now,
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  return [
    {
      url: REVA_PROFILE.siteUrl,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 1,
    },
    ...projectUrls,
  ];
}
