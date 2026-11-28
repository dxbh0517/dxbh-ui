import { ImageResponse } from "next/og";
import { OG_SIZE, siteHost } from "@/lib/seo";
import { OgDocCard } from "@/registry/dxbh-ui/ui/og-image/og-image";
import { POLISH_DESCRIPTION } from "./copy";

export const alt = "The dxbh-ui polish bar";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    <OgDocCard title="The polish bar" description={POLISH_DESCRIPTION} section="docs / polish" url={siteHost()} meta="guide" />,
    size,
  );
}
