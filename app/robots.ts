import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/seo";

// Search and AI citation crawlers are welcome: dxbh-ui is public documentation.
export const AI_CRAWLERS = [
  "GPTBot",
  "ChatGPT-User",
  "OAI-SearchBot",
  "PerplexityBot",
  "ClaudeBot",
  "Claude-User",
  "anthropic-ai",
  "Google-Extended",
  "Bingbot",
] as const;

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/" },
      { userAgent: [...AI_CRAWLERS], allow: "/" },
    ],
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}
