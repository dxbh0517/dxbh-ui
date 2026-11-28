import { ImageResponse } from "next/og";
import { entries, getEntry } from "@/content/generated";
import { clampDescription, OG_SIZE, ogText, siteHost } from "@/lib/seo";
import { NAMESPACE } from "@/lib/site";
import { OgDocCard } from "@/registry/dxbh-ui/ui/og-image/og-image";

export const alt = "Component card from the dxbh-ui registry";
export const size = OG_SIZE;
export const contentType = "image/png";
export const dynamicParams = false;

export function generateStaticParams() {
  return entries.map((e) => ({ slug: e.meta.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const meta = getEntry(slug)?.meta ?? { title: slug, description: "", slug };
  return new ImageResponse(
    <OgDocCard
      title={meta.title}
      description={ogText(clampDescription(meta.description, 150))}
      section={`docs / ${meta.slug}`}
      url={siteHost()}
      meta={`${NAMESPACE}/${meta.slug}`}
    />,
    size,
  );
}
