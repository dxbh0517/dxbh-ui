import type { Metadata } from "next";
import Link from "next/link";
import { entries } from "@/content/generated";
import { absoluteUrl, docPath, errorOgImagePath, noIndex, OG_SIZE } from "@/lib/seo";
import { REPO_URL } from "@/lib/site";

const description = "This page isn't part of dxbh-ui. Browse the component catalog, open a popular component, or read the polish bar.";
const image = { url: absoluteUrl(errorOgImagePath("404")), alt: "dxbh-ui: page not found", ...OG_SIZE };

// Next also injects noindex for not-found responses; this makes it explicit
// and stops the page from inheriting the home canonical.
export const metadata: Metadata = {
  title: "Page not found",
  description,
  robots: noIndex,
  openGraph: { type: "website", title: "Page not found · dxbh-ui", description, images: [image] },
  twitter: { card: "summary_large_image", title: "Page not found · dxbh-ui", description, images: [image.url] },
};

// Server-only on purpose: the root not-found ships with every route, so it
// mirrors the page-states EmptyState shell without its client bundle.
const shell =
  "flex flex-col items-center gap-3 rounded-xl bg-muted/40 px-6 py-16 text-center ring-1 ring-foreground/5 transition-opacity duration-(--duration-modal,240ms) ease-out starting:opacity-0";

const linkClass =
  "inline-flex h-10 items-center rounded-md px-4 text-sm font-medium outline-none transition-transform duration-(--duration-press,120ms) ease-out active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-ring/50";

export default function NotFound() {
  const popular = entries.filter((e) => e.meta.tier === 1).slice(0, 6);
  const first = entries.find((e) => e.meta.slug === "copy-button") ?? entries[0];

  return (
    <div className="space-y-10">
      <section className={shell} aria-labelledby="not-found-title">
        <p className="font-mono text-xs tracking-[0.2em] text-muted-foreground uppercase">404</p>
        <h1 id="not-found-title" className="text-3xl font-semibold tracking-[-0.02em] text-balance">
          Page not found
        </h1>
        <p className="max-w-lg text-sm text-pretty text-muted-foreground">
          The page you asked for isn&rsquo;t part of dxbh-ui. It may have been renamed, folded into another component,
          or the link has a typo. Every component lives at <code className="font-mono">/docs/</code> followed by its
          name, so start from the catalog, open a popular component below, or read the polish bar every component
          meets.
        </p>
        <nav aria-label="Ways to continue" className="mt-2 flex flex-wrap justify-center gap-2">
          <Link href="/" className={`${linkClass} bg-primary text-primary-foreground`}>
            Browse components
          </Link>
          {first ? (
            <Link href={docPath(first.meta.slug)} className={`${linkClass} ring-1 ring-foreground/10 hover:bg-muted`}>
              {first.meta.title}
            </Link>
          ) : null}
          <Link href="/docs/polish" className={`${linkClass} ring-1 ring-foreground/10 hover:bg-muted`}>
            Polish bar
          </Link>
          <a href={REPO_URL} className={`${linkClass} ring-1 ring-foreground/10 hover:bg-muted`}>
            GitHub
          </a>
        </nav>
      </section>

      {popular.length ? (
        <section className="space-y-4">
          <h2 className="text-sm font-medium text-muted-foreground">Popular components</h2>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {popular.map(({ meta }) => (
              <li key={meta.slug}>
                <Link
                  href={docPath(meta.slug)}
                  className="block h-full rounded-xl border p-4 transition-transform duration-(--duration-press) ease-out hover:bg-muted/50 active:scale-[0.99]"
                >
                  <h3 className="font-medium tracking-tight">{meta.title}</h3>
                  <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{meta.description}</p>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
