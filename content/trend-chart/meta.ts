import { defineMeta } from "../types";

export const meta = defineMeta({
  slug: "trend-chart",
  title: "Trend Chart",
  description:
    "A smoothed line chart with no chart library. Hover, touch or arrow-key through it and a crosshair and tooltip follow 1:1.",
  tier: 1,
  sources: [{ repo: "Vesrelle", path: "components/data/trend-chart.tsx", sha: "4619651f805b58c148c5a8eb9a4148ed261bb38e" }],
  polishNotes: [
    "Crosshair, point rings and tooltip position follow the pointer 1:1 with no transition: lag would read as a slow chart.",
    "The tooltip fades in once (popover duration); re-showing it within 400ms skips the fade, like warm toolbar tooltips.",
    "Keyboard inspection (arrows, Home, End, Escape) never fades in.",
    "The tooltip flips to the far side of the crosshair so it never covers the point it describes.",
    "Readout announced through a polite status region; the chart's accessible name stays put.",
    "Series told apart by ink weight and dash with shadcn foreground tokens, not brand hues.",
    "Optional reveal wipes in with clip-path once on first intersection, for marketing pages only; reduced motion makes it a fade.",
    "Data doesn't animate on first paint by default.",
    "touch-pan-y keeps vertical page scrolling working over the chart on touch.",
  ],
  props: [
    { name: "values", type: "number[]", description: "A single series. Use series for several." },
    { name: "series", type: "{ key: string; label: string; values: number[] }[]", description: "Several lines, up to four distinct styles." },
    { name: "ariaLabel", type: "string", required: true, description: "What the chart shows and its headline." },
    { name: "labels", type: "string[]", description: "One x label per point." },
    { name: "format", type: '"number" | "integer" | "compact" | "currency" | "percent" | "multiplier"', default: '"number"', description: "How readout values print." },
    { name: "formatOptions", type: "{ locale?: string; currency?: string }", description: "Locale and currency for formatting." },
    { name: "benchmark", type: "{ value: number; label?: string }", description: "Dashed reference line." },
    { name: "height", type: '"sm" | "md" | "lg"', default: '"md"', description: "Plot height." },
    { name: "interactive", type: "boolean", default: "true", description: "Pointer and keyboard inspection." },
    { name: "reveal", type: "boolean", default: "false", description: "Wipe in on first view. Marketing surfaces only." },
    { name: "onActiveChange", type: "(index: number | null) => void", description: "Inspected point changed." },
  ],
});
