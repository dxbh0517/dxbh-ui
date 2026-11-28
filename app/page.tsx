import type { Metadata } from "next";
import Link from "next/link";
import { entries } from "@/content/generated";
import registry from "@/registry.json";
import { Command } from "@/components/docs/command";
import { JsonLd } from "@/components/seo/json-ld";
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
      <section className="max-w-2xl space-y-4">
        <h1 className="text-4xl leading-[1.05] font-semibold tracking-[-0.02em] sm:text-5xl">dxbh-ui</h1>
        <p className="text-lg text-muted-foreground">
          A shadcn registry of React components lifted from real products and finished to one bar:
          interruptible motion, honest feedback, reduced-motion paths. You install the source and own it.
        </p>
        <Command value={installCommand("copy-button")} />
      </section>

      {tiers.map((tier) => {
        const items = entries.filter((e) => e.meta.tier === tier);
        if (items.length === 0) return null;
        return (
          <section key={tier} className="space-y-4">
            <h2 className="text-sm font-medium text-muted-foreground">{tier === 1 ? "Components" : "More components"}</h2>
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {items.map(({ meta }) => (
                <li key={meta.slug}>
                  <Link
                    href={`/docs/${meta.slug}`}
                    className="block h-full rounded-xl border p-4 transition-transform duration-(--duration-press) ease-out hover:bg-muted/50 active:scale-[0.99]"
                  >
                    <h3 className="font-medium tracking-tight">{meta.title}</h3>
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
          <h2 className="text-sm font-medium text-muted-foreground">Foundations</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Tokens, physics and hooks. Components pull these in on their own; install them directly to build your own.
          </p>
        </div>
        <ul className="divide-y rounded-xl border">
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
