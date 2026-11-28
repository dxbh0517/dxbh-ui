import { entries } from "@/content/generated";
import { buildLlmsFullTxt } from "@/lib/llms";

export const dynamic = "force-static";

export function GET() {
  const body = buildLlmsFullTxt(entries.map((e) => e.meta));
  return new Response(body, { headers: { "content-type": "text/plain; charset=utf-8" } });
}
