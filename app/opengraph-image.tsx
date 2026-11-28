import { ImageResponse } from "next/og";
import { entries } from "@/content/generated";
import { OG_SIZE, siteHost, SITE_NAME } from "@/lib/seo";
import { OgHomeCard } from "@/registry/dxbh-ui/ui/og-image/og-image";

export const alt = "dxbh-ui: polished React components for the shadcn CLI";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    <OgHomeCard
      brand={SITE_NAME}
      title="Polished React components, installed as source."
      description="Lifted from real products: interruptible motion, honest feedback, reduced-motion paths."
      url={siteHost()}
      meta={`${entries.length} components`}
    />,
    size,
  );
}
