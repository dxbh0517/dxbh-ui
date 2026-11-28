import { defineMeta } from "../types";

export const meta = defineMeta({
  slug: "panel",
  title: "Panel",
  description:
    "A report surface: one card whose sections stack on hairlines. Put stats, a chart and a table in one Panel and it reads as one document.",
  tier: 1,
  sources: [{ repo: "Vesrelle", path: "components/data/panel.tsx", sha: "4619651f805b58c148c5a8eb9a4148ed261bb38e" }],
  polishNotes: [
    "Brand surface and rule tokens replaced with the shadcn card and border colours.",
    "Hairlines between sections instead of nested cards; the first section has none.",
    "Heading defaults to an h3 so the outline stays meaningful; pass as to change it.",
    "Section padding tightens below the sm breakpoint so nothing scrolls at 390px.",
  ],
  props: [
    { name: "Panel", type: "HTMLAttributes<HTMLDivElement>", description: "The card." },
    { name: "PanelSection.flush", type: "boolean", default: "false", description: "Drop the padding for children that pad themselves." },
    { name: "PanelHeading.title", type: "ReactNode", required: true, description: "Section title." },
    { name: "PanelHeading.meta", type: "ReactNode", description: "Quiet trailing context: a range, a note, an action." },
    { name: "PanelHeading.as", type: '"p" | "h2" | "h3" | "h4"', default: '"h3"', description: "Heading element." },
  ],
});
