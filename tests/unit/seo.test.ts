import { describe, expect, it } from "vitest";
import robots, { AI_CRAWLERS } from "@/app/robots";
import sitemap from "@/app/sitemap";
import { entries } from "@/content/generated";
import { buildLlmsFullTxt, buildLlmsTxt } from "@/lib/llms";
import {
  absoluteUrl,
  clampDescription,
  componentJsonLd,
  errorOgImagePath,
  pageMetadata,
  serializeJsonLd,
  SITE_DESCRIPTION,
  websiteJsonLd,
} from "@/lib/seo";
import { SITE_URL } from "@/lib/site";

const metas = entries.map((e) => e.meta);

describe("seo helpers", () => {
  it("builds absolute URLs from the site origin", () => {
    expect(absoluteUrl("/docs/meter")).toBe(`${SITE_URL}/docs/meter`);
    expect(absoluteUrl("docs/meter")).toBe(`${SITE_URL}/docs/meter`);
    expect(absoluteUrl(errorOgImagePath("404"))).toBe(`${SITE_URL}/og/404`);
  });

  it("keeps the site description within a snippet", () => {
    expect(SITE_DESCRIPTION.length).toBeLessThanOrEqual(160);
  });

  it("clamps long descriptions at a word boundary", () => {
    const long = "word ".repeat(60);
    const out = clampDescription(long, 50);
    expect(out.length).toBeLessThanOrEqual(50);
    expect(out.endsWith("…")).toBe(true);
    expect(clampDescription("  short   text ")).toBe("short text");
  });

  it("gives pages a canonical and matching social fields", () => {
    const md = pageMetadata({ title: "Meter", description: "d", path: "/docs/meter", type: "article" });
    expect(md.alternates?.canonical).toBe("/docs/meter");
    expect(md.openGraph).toMatchObject({ url: "/docs/meter", type: "article", title: "Meter" });
    expect(md.twitter).toMatchObject({ card: "summary_large_image" });
    // An `images` key, even undefined, would suppress the segment's opengraph-image file.
    expect(Object.hasOwn(md.openGraph ?? {}, "images")).toBe(false);
    expect(Object.hasOwn(md.twitter ?? {}, "images")).toBe(false);
  });

  it("escapes JSON-LD so content can't close the script tag", () => {
    expect(serializeJsonLd({ x: "</script><script>" })).not.toContain("</script>");
  });

  it("lists every component in the home ItemList", () => {
    const [site, list] = websiteJsonLd(metas);
    expect(site["@type"]).toBe("WebSite");
    expect(list.numberOfItems).toBe(metas.length);
  });

  it("describes a component page as a TechArticle about source code", () => {
    const ld = componentJsonLd(metas[0]);
    expect(ld["@type"]).toBe("TechArticle");
    expect(ld.url).toBe(absoluteUrl(`/docs/${metas[0].slug}`));
  });
});

describe("discovery routes", () => {
  it("sitemap covers home, docs hub, polish and every docs page, and no error URLs", () => {
    const urls = sitemap().map((s) => s.url);
    expect(urls).toContain(absoluteUrl("/"));
    expect(urls).toContain(absoluteUrl("/docs"));
    expect(urls).toContain(absoluteUrl("/docs/polish"));
    for (const m of metas) expect(urls).toContain(absoluteUrl(`/docs/${m.slug}`));
    expect(urls.some((u) => /\/og\/|\/(404|500|_not-found)$/.test(u))).toBe(false);
    expect(new Set(urls).size).toBe(urls.length);
  });

  it("robots allows everyone, including AI citation crawlers", () => {
    const r = robots();
    const rules = Array.isArray(r.rules) ? r.rules : [r.rules];
    expect(rules.every((rule) => !rule.disallow)).toBe(true);
    const agents = rules.flatMap((rule) => rule.userAgent ?? []);
    for (const bot of ["GPTBot", "ClaudeBot", "PerplexityBot", "Google-Extended", "Bingbot"]) {
      expect(AI_CRAWLERS).toContain(bot);
      expect(agents).toContain(bot);
    }
    expect(r.sitemap).toBe(absoluteUrl("/sitemap.xml"));
  });

  it("llms.txt links every component with an absolute URL", () => {
    const txt = buildLlmsTxt(metas);
    expect(txt.startsWith("# dxbh-ui\n")).toBe(true);
    for (const m of metas) expect(txt).toContain(`(${absoluteUrl(`/docs/${m.slug}`)})`);
    expect(txt).toContain("npx shadcn@latest add @dxbh-ui/copy-button");
  });

  it("llms-full.txt carries install commands and polish notes", () => {
    const txt = buildLlmsFullTxt(metas);
    expect(txt).toContain(`## ${metas[0].title}`);
    expect(txt).toContain(metas[0].polishNotes[0]);
  });
});

describe("og text", () => {
  it("spells out glyphs the default OG font lacks, and shows the site host", async () => {
    const { ogText, siteHost } = await import("@/lib/seo");
    expect(ogText("Toggle with ⌘K")).toBe("Toggle with Cmd K");
    expect(siteHost()).toBe(SITE_URL.replace(/^https?:\/\//, ""));
  });
});
