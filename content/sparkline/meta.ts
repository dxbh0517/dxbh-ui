import { defineMeta } from "../types";

export const meta = defineMeta({
  slug: "sparkline",
  title: "Sparkline",
  description:
    "A trend line with nothing around it, for a tile where the shape matters and the figure is printed beside it. Server-renderable, no chart library.",
  tier: 1,
  sources: [{ repo: "Vesrelle", path: "components/data/sparkline.tsx", sha: "4619651f805b58c148c5a8eb9a4148ed261bb38e" }],
  polishNotes: [
    "Brand inks replaced with currentColor and the shared --positive / --negative tokens.",
    "Never animates, on first paint or after: data people read doesn't move.",
    "End marker is HTML positioned by the same unit fractions as the path, so it stays round at any width.",
    "Non-finite values are dropped instead of drawing NaN paths.",
    "Hidden from assistive tech unless given an ariaLabel, since the figure beside it already speaks.",
  ],
  props: [
    { name: "values", type: "number[]", required: true, description: "The series, oldest first." },
    { name: "tone", type: '"neutral" | "positive" | "negative"', default: '"neutral"', description: "Ink colour." },
    { name: "fill", type: "boolean", default: "true", description: "Faint area under the line." },
    { name: "marker", type: "boolean", default: "true", description: "Dot on the latest point." },
    { name: "ariaLabel", type: "string", description: "Describe the trend when nothing beside it does." },
  ],
});
