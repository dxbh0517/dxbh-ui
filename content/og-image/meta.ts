import { defineMeta } from "../types";

export const meta = defineMeta({
  slug: "og-image",
  title: "OG Image",
  description:
    "Blueprint share cards for docs, home and error pages. Inline-styled primitives (canvas, wordmark, headline, lead, status, rule, footer) and three recipes that any ImageResponse renderer can draw at 1200×630. Rendering stays in your app's opengraph-image route.",
  tier: 2,
  sources: [{ repo: "dxbh-ui", path: "registry/dxbh-ui/ui/og-image", sha: "2c3f7046f784b6406398e9600a0bc858cad09ce9" }],
  polishNotes: [
    "Blueprint material: a Prussian-blue sheet (oklch 35% 0.105 256), white line ink, a faint drafting grid and a square double keyline (2px, 6px gap, 1px). No blur, no gradients beyond the grid lines, no cards inside the card.",
    "Satori-safe: inline styles only, every multi-child element is display:flex, and colours are literal sRGB because ImageResponse reads neither CSS variables nor oklch. The oklch source sits beside each token.",
    "Display tracking tightens as size grows (-2.8px at 76px, -3.4px at 88px), and long titles step down a size so they hold to about three lines instead of overflowing the frame.",
    "Spatial consistency: one frame inset, one content inset and one stack gap shared by every recipe, so the wordmark and footer sit in the same place on every card.",
    "Measurements are mono: the footer address, the section path, the 1200 × 630 note and the dimension line under a status code. No tracked-caps eyebrows.",
    "Supporting copy is 8.3:1 on the sheet and captions 5.6:1, so the card still reads when a feed scales it down to a thumbnail.",
    "No next/* import: the package returns a React tree, and your route wraps it in ImageResponse.",
  ],
  props: [
    { name: "OgHomeCard.title", type: "string", required: true, description: "Site headline. Short titles get the 88px size." },
    { name: "OgDocCard.title", type: "string", required: true, description: "Page title." },
    { name: "OgDocCard.section", type: "string", default: '"docs"', description: "Mono path shown opposite the wordmark." },
    { name: "OgErrorCard.status", type: "number | string", required: true, description: "Status code set large in mono, such as 404 or 500." },
    { name: "OgErrorCard.title", type: "string", required: true, description: "One line on what went wrong." },
    { name: "description", type: "string", description: "Supporting line under the title (all recipes)." },
    { name: "brand", type: "string", default: '"dxbh-ui"', description: "Wordmark text (all recipes)." },
    { name: "url", type: "string", default: '"github.com/dxbh0517/dxbh-ui"', description: "Footer address; the protocol is stripped (all recipes)." },
    { name: "meta", type: "ReactNode", description: "Right-hand footer note (all recipes)." },
    { name: "renderOgTree", type: '(variant: "home" | "doc" | "error", props) => ReactElement', description: "Builds a recipe by name, for one route that serves several cards." },
  ],
});
