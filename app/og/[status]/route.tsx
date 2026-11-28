import { ImageResponse } from "next/og";
import { ERROR_STATUSES, OG_SIZE, siteHost, type ErrorStatus } from "@/lib/seo";
import { OgErrorCard } from "@/registry/dxbh-ui/ui/og-image/og-image";

// Static images for error-page metadata: /og/404 and /og/500.
export const dynamicParams = false;

export function generateStaticParams() {
  return ERROR_STATUSES.map((status) => ({ status }));
}

const copy: Record<ErrorStatus, { title: string; description: string }> = {
  "404": { title: "Page not found", description: "That page isn't part of dxbh-ui. The component catalog is one link away." },
  "500": { title: "Something went wrong", description: "dxbh-ui hit an unexpected error. Trying again usually fixes it." },
};

export async function GET(_request: Request, { params }: RouteContext<"/og/[status]">) {
  const { status } = (await params) as { status: ErrorStatus };
  return new ImageResponse(<OgErrorCard status={status} {...copy[status]} url={siteHost()} />, OG_SIZE);
}
