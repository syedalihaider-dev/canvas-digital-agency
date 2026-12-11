import type { MetadataRoute } from "next";
import { CONTENT_UPDATED, SITE } from "@/lib/constants";

/** Static date (not `new Date()`) so the sitemap prerenders under Cache Components. */
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: `${SITE.url}/`,
      lastModified: new Date(`${CONTENT_UPDATED}T00:00:00Z`),
      changeFrequency: "monthly",
      priority: 1,
    },
  ];
}
