import type { MetadataRoute } from "next";
import { entries } from "@/content/generated";
import { absoluteUrl, docPath } from "@/lib/seo";

// Hub (home), docs index, polish guide, and one spoke per component. Error URLs
// are never listed.
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: absoluteUrl("/"), changeFrequency: "weekly", priority: 1 },
    { url: absoluteUrl("/docs"), changeFrequency: "weekly", priority: 0.9 },
    { url: absoluteUrl("/docs/polish"), changeFrequency: "monthly", priority: 0.8 },
    ...entries.map((e) => ({
      url: absoluteUrl(docPath(e.meta.slug)),
      changeFrequency: "monthly" as const,
      priority: e.meta.tier === 1 ? 0.7 : 0.6,
    })),
  ];
}
