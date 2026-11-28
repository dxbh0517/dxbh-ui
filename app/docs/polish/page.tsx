import { readFile } from "node:fs/promises";
import path from "node:path";
import type { Metadata } from "next";
import { marked } from "marked";
import { pageMetadata } from "@/lib/seo";
import { POLISH_DESCRIPTION } from "./copy";

// The card comes from ./opengraph-image.tsx.
export const metadata: Metadata = pageMetadata({
  title: "Polish",
  description: POLISH_DESCRIPTION,
  path: "/docs/polish",
  type: "article",
});

export default async function PolishPage() {
  const markdown = await readFile(path.join(process.cwd(), "docs/POLISH.md"), "utf8");
  // Our own checked-in Markdown, rendered at build time.
  const html = await marked.parse(markdown, { gfm: true });
  return <article className="prose-dxbh-ui max-w-3xl" dangerouslySetInnerHTML={{ __html: html }} />;
}
