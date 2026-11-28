import { readFile } from "node:fs/promises";
import path from "node:path";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CodeBlock } from "@/components/docs/code-block";
import { InstallTabs } from "@/components/docs/install-tabs";
import { Preview } from "@/components/docs/preview";
import { PropsTable } from "@/components/docs/props-table";
import { JsonLd } from "@/components/seo/json-ld";
import { entries, getEntry } from "@/content/generated";
import { clampDescription, componentJsonLd, docPath, pageMetadata } from "@/lib/seo";
import { toConsumerImports } from "@/lib/site";

export const dynamicParams = false;

export function generateStaticParams() {
  return entries.map((e) => ({ slug: e.meta.slug }));
}

export async function generateMetadata({ params }: PageProps<"/docs/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const entry = getEntry(slug);
  if (!entry) return {};
  // The card comes from ./opengraph-image.tsx.
  return pageMetadata({
    title: entry.meta.title,
    description: clampDescription(entry.meta.description),
    path: docPath(slug),
    type: "article",
  });
}

// Pages are prerendered, so the source files are read at build time only.
const read = (file: string) => readFile(path.join(/*turbopackIgnore: true*/ process.cwd(), file), "utf8");

export default async function ComponentPage({ params }: PageProps<"/docs/[slug]">) {
  const { slug } = await params;
  const entry = getEntry(slug);
  if (!entry) notFound();
  const { meta, Demo } = entry;
  const [demoSource, ...sources] = await Promise.all([read(entry.demoFile), ...entry.files.map(read)]);

  return (
    <article className="space-y-12">
      <JsonLd data={componentJsonLd(meta)} />
      <header className="max-w-2xl space-y-3">
        <h1 className="text-3xl leading-tight font-semibold tracking-[-0.02em]">{meta.title}</h1>
        <p className="text-muted-foreground">{meta.description}</p>
      </header>

      <Preview Demo={Demo} title={meta.title} />

      <Section title="Install">
        <InstallTabs
          name={meta.slug}
          files={entry.files}
          dependencies={entry.dependencies}
          registryDependencies={entry.registryDependencies}
        />
      </Section>

      <Section title="Usage">
        <CodeBlock code={toConsumerImports(demoSource)} filename="demo.tsx" />
      </Section>

      <Section title="Props">
        <PropsTable props={meta.props} />
      </Section>

      <Section title="Polish">
        <ul className="space-y-2 text-sm text-muted-foreground">
          {meta.polishNotes.map((note) => (
            <li key={note} className="flex gap-3">
              <span aria-hidden="true" className="mt-2 size-1 shrink-0 rounded-full bg-foreground/40" />
              <span>{note}</span>
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Source">
        <div className="space-y-4">
          {entry.files.map((file, i) => (
            <CodeBlock key={file} code={toConsumerImports(sources[i])} filename={file.split("/").pop()} />
          ))}
        </div>
        <p className="mt-3 text-xs text-muted-foreground">
          Extracted from{" "}
          {meta.sources.map((s, i) => (
            <span key={s.path}>
              {i > 0 ? ", " : null}
              <code className="font-mono">
                {s.repo}/{s.path}
              </code>{" "}
              at <code className="font-mono">{s.sha.slice(0, 7)}</code>
            </span>
          ))}
          .
        </p>
      </Section>
    </article>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-4">
      <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
      {children}
    </section>
  );
}
