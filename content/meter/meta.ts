import { defineMeta } from "../types";

export const meta = defineMeta({
  slug: "meter",
  title: "Meter",
  description:
    "A share of a whole as a hairline bar, with an optional tick for where the value should be, so it answers “ahead or behind?” without a second chart.",
  tier: 1,
  sources: [{ repo: "Vesrelle", path: "components/data/meter.tsx", sha: "4619651f805b58c148c5a8eb9a4148ed261bb38e" }],
  polishNotes: [
    "Fill is a full-width bar scaled with scaleX from origin-left, never an animated width.",
    "Updates ease with the modal duration token on transform only; first paint doesn't animate.",
    "Reduced motion makes updates instant.",
    "Brand inks replaced with foreground, --positive and --negative on the shadcn muted track.",
    "role=\"meter\" with aria-valuetext when labelled; hidden when the figure is printed beside it.",
  ],
  props: [
    { name: "value", type: "number", required: true, description: "0–100, clamped." },
    { name: "marker", type: "number", description: "Expected position, 0–100, drawn as a tick." },
    { name: "tone", type: '"neutral" | "positive" | "negative"', default: '"neutral"', description: "Fill colour." },
    { name: "size", type: '"xs" | "sm" | "md"', default: '"sm"', description: "xs is a 32px inline bar; sm and md span the container." },
    { name: "label", type: "string", description: "Accessible name. Omit only when the figure is beside it." },
    { name: "valueText", type: "string", description: "Spoken value. Defaults to the percentage." },
  ],
});
