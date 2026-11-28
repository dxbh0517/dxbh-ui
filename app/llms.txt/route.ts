import { entries } from "@/content/generated";
import registry from "@/registry.json";
import { buildLlmsTxt } from "@/lib/llms";

export const dynamic = "force-static";

export function GET() {
  const body = buildLlmsTxt(
    entries.map((e) => e.meta),
    registry.items.filter((item) => item.type !== "registry:ui"),
  );
  return new Response(body, { headers: { "content-type": "text/plain; charset=utf-8" } });
}
