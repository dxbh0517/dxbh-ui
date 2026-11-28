/* Hallmark · component: og-image · genre: modern-minimal · theme: Blueprint (1/3, dealt) · states: preview · contrast: pass · v2.0.0 */
// Critique: cyanotype sheet + white keylines for share cards; no blur (ImageResponse + Blueprint).

// Tokens for Open Graph cards rendered by an ImageResponse renderer (Satori)
// or by the DOM. Satori has no CSS variables and no oklch, so every colour is
// a literal sRGB value; the oklch source is kept beside each one.

/** Open Graph canvas, in CSS pixels. */
export const OG_SIZE = { width: 1200, height: 630 } as const;

export const OG_COLOR = {
  /** Prussian-blue sheet. oklch(35% 0.105 256). */
  sheet: "#0d3970",
  /** Line ink: the keylines, the wordmark, the headline. */
  ink: "#ffffff",
  /** Supporting copy. oklch(88% 0.03 240); 8.3:1 on the sheet. */
  muted: "#c7dbea",
  /** Measurements and captions. oklch(75% 0.05 245); 5.6:1 on the sheet. */
  faint: "#94b2cc",
  /** Hairline rules and the inner keyline. */
  rule: "rgba(255, 255, 255, 0.55)",
  /** The drafting grid behind everything. */
  grid: "rgba(255, 255, 255, 0.07)",
} as const;

/** Font stacks as plain strings. Pass matching `fonts` to ImageResponse to get them; otherwise it falls back to its default sans. */
export const OG_FONT = {
  sans: '"Geist", "Inter", ui-sans-serif, system-ui, sans-serif',
  mono: '"Geist Mono", ui-monospace, "SF Mono", Menlo, monospace',
} as const;

/** Type scale. Display sizes track tighter as they grow, as optical sizing would. */
export const OG_TYPE = {
  brand: { fontSize: 34, fontWeight: 600, letterSpacing: -1, lineHeight: 1 },
  headline: { fontSize: 76, fontWeight: 600, letterSpacing: -2.8, lineHeight: 1.04 },
  lead: { fontSize: 30, fontWeight: 400, letterSpacing: -0.3, lineHeight: 1.36 },
  status: { fontSize: 232, fontWeight: 500, letterSpacing: -10, lineHeight: 0.9 },
  meta: { fontSize: 20, fontWeight: 400, letterSpacing: 0, lineHeight: 1 },
} as const;

/** Spatial system: one margin, one keyline inset, one grid cell. */
export const OG_SPACE = {
  /** Sheet edge to the outer keyline. */
  frame: 28,
  /** Gap between the two keylines of the double frame. */
  keylineGap: 6,
  /** Outer keyline to content. */
  inset: 64,
  /** Drafting grid cell. */
  grid: 40,
  /** Vertical rhythm between stacked blocks. */
  stack: 28,
} as const;

/** Headline size that keeps long titles on about three lines. */
export function fitHeadline(text: string): { fontSize: number; letterSpacing: number } {
  const n = text.length;
  if (n <= 28) return { fontSize: 88, letterSpacing: -3.4 };
  if (n <= 48) return { fontSize: OG_TYPE.headline.fontSize, letterSpacing: OG_TYPE.headline.letterSpacing };
  if (n <= 72) return { fontSize: 64, letterSpacing: -2.2 };
  return { fontSize: 54, letterSpacing: -1.6 };
}
