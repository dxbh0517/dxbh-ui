import { defineMeta } from "../types";

export const meta = defineMeta({
  slug: "stat",
  title: "Stat",
  description:
    "Label, figure, delta: the unit for a number shown on its own. StatStrip splits a row of them on hairlines and StatRow fits one on a line.",
  tier: 1,
  sources: [{ repo: "Vesrelle", path: "components/data/stat.tsx", sha: "4619651f805b58c148c5a8eb9a4148ed261bb38e" }],
  polishNotes: [
    "The figure ticks (a short opacity, blur and 0.3em rise via @starting-style) only when its value changes on the client; server render and hydration never animate.",
    "The tick rises when a number grows and drops when it shrinks.",
    "Reduced motion keeps the fade and drops the movement and blur.",
    "Tabular digits so an updating figure doesn't jitter.",
    "Brand label and ink classes replaced with shadcn foreground tokens and --positive / --negative.",
    "StatStrip hides its outer rules at any column count with a 1px pull inside a clipping box.",
  ],
  props: [
    { name: "label", type: "ReactNode", required: true, description: "What the figure is." },
    { name: "value", type: "ReactNode", required: true, description: "The formatted figure." },
    { name: "delta", type: "DeltaProps", description: "Signed change, rendered with Delta." },
    { name: "hint", type: "ReactNode", description: "Quiet context under the figure." },
    { name: "tone", type: '"neutral" | "positive" | "negative"', default: '"neutral"', description: "Colour the figure itself; reserve for counts that signal a problem or success." },
    { name: "size", type: '"sm" | "md" | "lg"', default: '"md"', description: "Figure size." },
    { name: "valueKey", type: "string | number", description: "Identity for the update tick when value is a node." },
  ],
});
