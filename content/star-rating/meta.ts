import { defineMeta } from "../types";

export const meta = defineMeta({
  slug: "star-rating",
  title: "Star Rating",
  description:
    "A star rating you scrub with a finger or the arrow keys. The fill follows the pointer 1:1 and commits on release. RatingDisplay shows a read-only score filled to any fraction.",
  tier: 1,
  sources: [{ repo: "Kanshelf", path: "web/src/components/kanshelf/star-rating.tsx", sha: "e889ab68f8ad16997e03624407f52accbf6c3084" }],
  polishNotes: [
    "Pointer capture on press, so the fill tracks the finger 1:1 even outside the stars. The value commits once, on pointer-up. pointercancel discards the scrub.",
    "Hover preview only on devices with real hover ((hover: hover) and (pointer: fine)). Touch never leaves a stale preview.",
    "A second pointer is ignored while one is scrubbing.",
    "The track does not scale on press. Shrinking it would pull the stars out from under the finger. The clear button keeps the 0.97 press.",
    "No per-star bounce or fill transition. The fill is a clip-path that follows the input exactly.",
    "Configurable max and step. Values are in stars (3.5), not a 1–10 wire format.",
    "ARIA slider with aria-valuetext (\"3.5 stars\" or \"Not rated\"). Arrows, PageUp/PageDown, Home/End, and Delete or Backspace to clear.",
    "The score uses tabular-nums and a fixed minimum width so it doesn't jitter.",
    "Neutral tokens: foreground fill on a muted outline, no brand colour.",
  ],
  props: [
    { name: "label", type: "string", required: true, description: "Accessible name." },
    { name: "value", type: "number | null", description: "Rating in stars when controlled; null when unrated." },
    { name: "defaultValue", type: "number | null", default: "null", description: "Initial rating when uncontrolled." },
    { name: "onValueChange", type: "(value: number | null) => void", description: "Called on pointer-up, on each key press, or on clear." },
    { name: "max", type: "number", default: "5", description: "Number of stars." },
    { name: "step", type: "number", default: "0.5", description: "Smallest increment, in stars." },
    { name: "clearable", type: "boolean", default: "true", description: "Show the clear button and accept Delete/Backspace." },
    { name: "showNumber", type: "boolean", default: "true", description: "Show the score beside the stars." },
    { name: "size", type: '"sm" | "default" | "lg"', default: '"default"', description: "Star size." },
    { name: "disabled", type: "boolean", default: "false", description: "Read-only and dimmed." },
  ],
});
