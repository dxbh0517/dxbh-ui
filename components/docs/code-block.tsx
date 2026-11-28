import { codeToHtml } from "shiki";
import { CopyButton } from "@/registry/dxbh-ui/ui/copy-button/copy-button";
import { cn } from "@/registry/dxbh-ui/lib/utils";

const langFor = (filename: string) => {
  const ext = filename.split(".").pop() ?? "";
  return ({ tsx: "tsx", ts: "ts", json: "json", css: "css", sh: "bash" } as Record<string, string>)[ext] ?? "text";
};

/** Server-highlighted code with a copy button. Light and dark themes ship together. */
export async function CodeBlock({
  code,
  filename,
  lang,
  className,
}: {
  code: string;
  filename?: string;
  lang?: string;
  className?: string;
}) {
  const html = await codeToHtml(code.trimEnd(), {
    lang: lang ?? (filename ? langFor(filename) : "text"),
    themes: { light: "github-light", dark: "github-dark" },
    defaultColor: "light",
  });
  return (
    <figure className={cn("overflow-hidden rounded-xl border bg-muted/40", className)}>
      <figcaption className="flex h-10 items-center justify-between border-b pr-1 pl-3 text-xs text-muted-foreground">
        <span className="font-mono">{filename ?? lang}</span>
        <CopyButton value={code} label={filename ? `Copy ${filename}` : "Copy code"} />
      </figcaption>
      <div
        className="max-h-[32rem] overflow-auto p-4 font-mono text-[13px] leading-relaxed [&_pre]:outline-none"
        dangerouslySetInnerHTML={{ __html: html }}
      />
    </figure>
  );
}
