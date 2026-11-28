import { defineMeta } from "../types";

export const meta = defineMeta({
  slug: "delta",
  title: "Delta",
  description:
    "A signed change next to a figure. Direction and sentiment are separate, so a falling cost can point down and still read as good news.",
  tier: 1,
  sources: [{ repo: "Vesrelle", path: "components/data/delta.tsx", sha: "4619651f805b58c148c5a8eb9a4148ed261bb38e" }],
  polishNotes: [
    "Colour comes from --positive / --negative; the arrow glyph carries the meaning when colour can't be seen.",
    "Direction is spoken (\"Up\", \"Down\", \"No change\") so screen readers don't hear a bare percentage.",
    "Adds a flat direction with a neutral tone.",
    "Hand-drawn SVG replaced with lucide-react arrows.",
    "Tabular digits so a column of deltas lines up.",
  ],
  props: [
    { name: "dir", type: '"up" | "down" | "flat"', required: true, description: "Which way the figure moved." },
    { name: "value", type: "string", description: "The formatted magnitude, e.g. \"8.4%\"." },
    { name: "tone", type: '"positive" | "negative" | "neutral"', description: "Sentiment. Defaults to following dir." },
    { name: "caption", type: "string", description: "Quiet trailing context." },
    { name: "labels", type: "Partial<Record<DeltaDir, string>>", description: "Spoken direction words, for localisation." },
  ],
});
