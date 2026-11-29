import type { Metadata } from "next";
import Link from "next/link";
import { entries } from "@/content/generated";
import registry from "@/registry.json";
import { HomeHero } from "@/components/docs/home-hero";
import { JsonLd } from "@/components/seo/json-ld";
import { pageMetadata, SITE_DESCRIPTION, SITE_TITLE, websiteJsonLd } from "@/lib/seo";

export const metadata: Metadata = {
  ...pageMetadata({ title: SITE_TITLE, description: SITE_DESCRIPTION, path: "/" }),
  title: { absolute: SITE_TITLE },
};

const foundations = registry.items.filter((item) => item.type !== "registry:ui");

/** Real tier-1 components, in catalog order, for the hero's registry field. */
const heroItems = entries
  .filter((e) => e.meta.tier === 1)
  .slice(0, 8)
  .map(({ meta }) => ({ slug: meta.slug, title: meta.title }));

export default function Home() {
  const tiers = [1, 2] as const;
  return (
    <div data-bleed>
      <JsonLd data={websiteJsonLd(entries.map((e) => e.meta))} />
      <HomeHero items={heroItems} initial="copy-button" />

      <div className="mx-auto w-full max-w-5xl space-y-16 px-4 pt-16 sm:px-6">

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
    </div>
  );
}
