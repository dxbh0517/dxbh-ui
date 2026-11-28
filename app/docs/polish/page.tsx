import { readFile } from "node:fs/promises";
import path from "node:path";
import type { Metadata } from "next";
import { marked } from "marked";

export const metadata: Metadata = {
  title: "Polish",
  description: "The motion, feedback and accessibility bar every hone component meets.",
};

export default async function PolishPage() {
  const markdown = await readFile(path.join(process.cwd(), "docs/POLISH.md"), "utf8");
  // Our own checked-in Markdown, rendered at build time.
  const html = await marked.parse(markdown, { gfm: true });
  return <article className="prose-hone max-w-3xl" dangerouslySetInnerHTML={{ __html: html }} />;
}
