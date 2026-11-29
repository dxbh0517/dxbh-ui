import type { Metadata } from "next";
import type { ItemMeta } from "@/content/types";
import { NAMESPACE, REPO_URL, SITE_URL, installCommand } from "@/lib/site";
import { OG_SIZE } from "@/registry/dxbh-ui/ui/og-image/og-tokens";

export const SITE_NAME = "dxbh-ui";
export const SITE_TITLE = "dxbh-ui: polished React components for shadcn";
export const SITE_DESCRIPTION =
  "dxbh-ui is a shadcn registry of polished React components: interruptible motion, honest feedback and reduced-motion paths. Install the source and own it.";

export { OG_SIZE };

export const absoluteUrl = (pathname = "/") => `${SITE_URL}${pathname.startsWith("/") ? pathname : `/${pathname}`}`;

export const docPath = (slug: string) => `/docs/${slug}`;

export type ErrorStatus = "404" | "500";
export const ERROR_STATUSES: readonly ErrorStatus[] = ["404", "500"];
/** Static OG image for an error page, served by app/og/[status]/route.tsx. */
export const errorOgImagePath = (status: ErrorStatus) => `/og/${status}`;

/** Error surfaces must never be indexed or followed. */
export const noIndex: Metadata["robots"] = {
  index: false,
  follow: false,
  googleBot: { index: false, follow: false },
};

/** Collapse whitespace and cut at a word boundary, for meta descriptions. */
export function clampDescription(text: string, max = 160) {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  const lastSpace = cut.lastIndexOf(" ");
  return `${(lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : cut).replace(/[\s,;:.–—-]+$/, "")}…`;
}

/**
 * Per-page metadata with a canonical URL and matching Open Graph / Twitter
 * fields. Leave `image` out when the segment has an opengraph-image file:
 * file-based images take precedence and are injected by Next.
 */
export function pageMetadata({
  title,
  description,
  path,
  image,
  type = "website",
}: {
  title: string;
  description: string;
  path: string;
  image?: { url: string; alt: string };
  type?: "website" | "article";
}): Metadata {
  // Only set `images` when given: Next skips a segment's opengraph-image file
  // whenever the key exists, even with an undefined value.
  const og = image ? { images: [{ url: image.url, alt: image.alt, ...OG_SIZE }] } : {};
  const tw = image ? { images: [image.url] } : {};
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { type, title, description, url: path, siteName: SITE_NAME, locale: "en_US", ...og },
    twitter: { card: "summary_large_image", title, description, ...tw },
  };
}

type JsonLd = Record<string, unknown>;

/** Serialize JSON-LD for a script tag; escapes `<` so content can't close it. */
export const serializeJsonLd = (data: JsonLd | JsonLd[]) => JSON.stringify(data).replace(/</g, "\\u003c");

/** Person credit for Omar ElShazly — head/JSON-LD only, never rendered visibly. */
export const AUTHOR_PERSON: JsonLd = {
  "@type": "Person",
  name: "Omar ElShazly",
  url: "https://www.elshazly.dev/",
  jobTitle: "Software Developer",
  description: "Software developer based in Canada and Egypt",
  homeLocation: [
    {
      "@type": "Place",
      address: { "@type": "PostalAddress", addressCountry: "CA" },
    },
    {
      "@type": "Place",
      address: { "@type": "PostalAddress", addressCountry: "EG" },
    },
  ],
  sameAs: [
    "https://github.com/dxbh0517",
    "https://www.linkedin.com/in/elshazlyomar",
    "https://moments.photos",
  ],
  owns: {
    "@type": "CreativeWork",
    name: "moments.photos",
    url: "https://moments.photos",
  },
};

/** Site-wide WebSite JSON-LD with author/creator; safe to emit from the root layout. */
export function authorshipWebsiteJsonLd(): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${absoluteUrl("/")}#website`,
    name: SITE_NAME,
    url: absoluteUrl("/"),
    author: AUTHOR_PERSON,
    creator: AUTHOR_PERSON,
  };
}

export function websiteJsonLd(items: { title: string; slug: string; description: string }[]): JsonLd[] {
  return [
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      "@id": `${absoluteUrl("/")}#website`,
      name: SITE_NAME,
      url: absoluteUrl("/"),
      description: SITE_DESCRIPTION,
      inLanguage: "en",
      sameAs: [REPO_URL],
      author: AUTHOR_PERSON,
      creator: AUTHOR_PERSON,
    },
    {
      "@context": "https://schema.org",
      "@type": "ItemList",
      name: "dxbh-ui components",
      numberOfItems: items.length,
      itemListElement: items.map((item, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: item.title,
        url: absoluteUrl(docPath(item.slug)),
        description: item.description,
      })),
    },
  ];
}

export function componentJsonLd(meta: Pick<ItemMeta, "slug" | "title" | "description" | "polishNotes">): JsonLd {
  const url = absoluteUrl(docPath(meta.slug));
  return {
    "@context": "https://schema.org",
    "@type": "TechArticle",
    "@id": `${url}#article`,
    headline: `${meta.title}: a polished React component`,
    description: meta.description,
    url,
    inLanguage: "en",
    isPartOf: { "@id": `${absoluteUrl("/")}#website` },
    proficiencyLevel: "Intermediate",
    about: {
      "@type": "SoftwareSourceCode",
      name: meta.title,
      description: meta.description,
      programmingLanguage: ["TypeScript", "React"],
      runtimePlatform: "React 19",
      codeRepository: REPO_URL,
      text: installCommand(meta.slug),
    },
    articleSection: ["Install", "Usage", "Props", "Polish", "Source"],
    keywords: [meta.title, "React component", "shadcn registry", `${NAMESPACE}/${meta.slug}`].join(", "),
    abstract: meta.polishNotes.slice(0, 3).join(" "),
  };
}

/** SITE_URL without the protocol, for the OG card footer (e.g. "dxbh-ui.dev"). */
export const siteHost = () => SITE_URL.replace(/^https?:\/\//, "");

/**
 * Text for OG cards. The default ImageResponse font has no ⌘ glyph and the
 * runtime fallback fetch fails at build, so spell symbols out.
 */
export const ogText = (text: string) => text.replace(/⌘/g, "Cmd ").replace(/ {2,}/g, " ");
