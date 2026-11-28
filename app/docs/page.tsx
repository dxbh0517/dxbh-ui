import type { Metadata } from "next";
import Link from "next/link";
import { entries } from "@/content/generated";
import registry from "@/registry.json";
import { Command } from "@/components/docs/command";
import { LLM_TXT_ALIAS, LLMS_FULL_TXT, LLMS_TXT } from "@/lib/paths";
import { pageMetadata } from "@/lib/seo";
import { installCommand, NAMESPACE, registriesSnippet, SITE_URL } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Docs",
  description: "Get started with dxbh-ui: register the namespace, install a component, and read the polish bar.",
  path: "/docs",
});

const foundations = registry.items.filter((item) => item.type !== "registry:ui");

export default function DocsIndex() {
  return (
    <div className="space-y-14">
      <header className="max-w-2xl space-y-3">
        <h1 className="font-heading text-3xl font-semibold tracking-[-0.02em] sm:text-4xl">Docs</h1>
        <p className="text-muted-foreground">
          Add the registry once, install any component as source, then shape it in your app.
        </p>
      </header>

      <section className="space-y-4">
        <h2 className="font-heading text-sm font-medium text-muted-foreground">Get started</h2>
        <div className="cut space-y-4 p-5 shadow-[var(--shadow-card)]">
          <p className="text-sm text-muted-foreground">
            Put the {NAMESPACE} registry in <code className="font-mono text-foreground">components.json</code>:
          </p>
          <pre className="graphite overflow-x-auto rounded-[var(--radius-input)] p-4 font-mono text-[13px] leading-relaxed">
            {registriesSnippet(SITE_URL)}
          </pre>
          <p className="text-sm text-muted-foreground">Then install a component:</p>
          <Command value={installCommand("copy-button")} />
        </div>
      </section>

      <section id="components" className="space-y-4 scroll-mt-20">
        <h2 className="font-heading text-sm font-medium text-muted-foreground">Components</h2>
        <ul className="grid gap-3 sm:grid-cols-2">
          {entries.map(({ meta }) => (
            <li key={meta.slug}>
              <Link
                href={`/docs/${meta.slug}`}
                className="cut block h-full p-4 shadow-[var(--shadow-card)] transition-transform duration-(--duration-press) ease-out hover:bg-muted/50 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
              >
                <h3 className="font-heading font-medium tracking-tight">{meta.title}</h3>
                <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{meta.description}</p>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="space-y-4">
        <h2 className="font-heading text-sm font-medium text-muted-foreground">Guides</h2>
        <ul className="cut divide-y shadow-[var(--shadow-card)]">
          <li>
            <Link
              href="/docs/polish"
              className="flex flex-col gap-1 p-4 transition-colors hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 sm:flex-row sm:items-baseline sm:gap-4"
            >
              <span className="font-heading font-medium sm:w-40">Polish</span>
              <span className="text-sm text-muted-foreground">
                Motion, feedback, and accessibility rules every component meets.
              </span>
            </Link>
          </li>
          <li className="flex flex-col gap-1 p-4 sm:flex-row sm:items-baseline sm:gap-4">
            <span className="font-heading font-medium sm:w-40">For agents</span>
            <span className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
              <a href={LLMS_TXT} className="font-mono text-[var(--color-accent)] underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50">
                {LLMS_TXT}
              </a>
              <a href={LLM_TXT_ALIAS} className="font-mono text-[var(--color-accent)] underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50">
                {LLM_TXT_ALIAS}
              </a>
              <a href={LLMS_FULL_TXT} className="font-mono text-[var(--color-accent)] underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50">
                {LLMS_FULL_TXT}
              </a>
            </span>
          </li>
        </ul>
      </section>

      <section className="space-y-4">
        <h2 className="font-heading text-sm font-medium text-muted-foreground">Foundations</h2>
        <ul className="cut divide-y shadow-[var(--shadow-card)]">
          {foundations.map((item) => (
            <li key={item.name} className="flex flex-col gap-1 p-4 sm:flex-row sm:items-baseline sm:gap-4">
              <code className="shrink-0 font-mono text-sm sm:w-48">@dxbh-ui/{item.name}</code>
              <p className="text-sm text-muted-foreground">{item.description}</p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
