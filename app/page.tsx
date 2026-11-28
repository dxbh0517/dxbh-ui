import type { Metadata } from "next";
import Link from "next/link";
import { entries } from "@/content/generated";
import registry from "@/registry.json";
import { Command } from "@/components/docs/command";
import { JsonLd } from "@/components/seo/json-ld";
import { LLMS_TXT } from "@/lib/paths";
import { pageMetadata, SITE_DESCRIPTION, SITE_TITLE, websiteJsonLd } from "@/lib/seo";
import { installCommand } from "@/lib/site";

export const metadata: Metadata = {
  ...pageMetadata({ title: SITE_TITLE, description: SITE_DESCRIPTION, path: "/" }),
  title: { absolute: SITE_TITLE },
};

const foundations = registry.items.filter((item) => item.type !== "registry:ui");

export default function Home() {
  const tiers = [1, 2] as const;
  return (
    <div className="space-y-16">
      <JsonLd data={websiteJsonLd(entries.map((e) => e.meta))} />

      <section className="hm-field relative -mx-4 overflow-hidden border-y border-[var(--hm-rule)] px-4 py-12 sm:-mx-6 sm:px-6 sm:py-14">
        <div className="relative grid gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-end lg:gap-12">
          <div className="space-y-5">
            <h1 className="hm-display font-heading">dxbh-ui</h1>
            <p className="hm-lead">
              Polished React components for the shadcn CLI. Install the source and own it.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/docs"
                className="key key-primary inline-flex h-11 items-center justify-center px-5 font-heading text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
              >
                Get started
              </Link>
              <Link
                href="#components"
                className="key inline-flex h-11 items-center justify-center px-5 font-heading text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
              >
                Browse components
              </Link>
            </div>
          </div>
          <div className="space-y-3">
            <p className="text-sm text-muted-foreground">Install one component</p>
            <Command value={installCommand("copy-button")} />
            <p className="text-sm text-muted-foreground">
              Agents: read{" "}
              <a href={LLMS_TXT} className="font-mono text-[var(--color-accent)] underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50">
                llms.txt
              </a>
              .
            </p>
          </div>
        </div>
      </section>

      {tiers.map((tier) => {
        const items = entries.filter((e) => e.meta.tier === tier);
        if (items.length === 0) return null;
        return (
          <section
            key={tier}
            id={tier === 1 ? "components" : undefined}
            className="space-y-4 scroll-mt-20"
          >
            <h2 className="font-heading text-sm font-medium text-muted-foreground">
              {tier === 1 ? "Components" : "More components"}
            </h2>
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {items.map(({ meta }) => (
                <li key={meta.slug}>
                  <Link
                    href={`/docs/${meta.slug}`}
                    className="cut block h-full p-4 shadow-[var(--shadow-card)] transition-transform duration-(--duration-press) ease-out hover:bg-muted/50 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
                  >
                    <h3 className="font-heading font-medium tracking-tight">{meta.title}</h3>
                    <p className="mt-1 line-clamp-3 text-sm text-muted-foreground">{meta.description}</p>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        );
      })}

      <section className="space-y-4">
        <div>
          <h2 className="font-heading text-sm font-medium text-muted-foreground">Foundations</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Tokens, physics and hooks. Components pull these in on their own; install them directly to build your own.
          </p>
        </div>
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
