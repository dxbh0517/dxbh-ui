import { defineMeta } from "../types";

export const meta = defineMeta({
  slug: "countdown",
  title: "Countdown",
  description:
    "A deadline chip that reads “2d 4h left”. The server renders the end date in UTC inside <time dateTime>; after hydration it counts down on a shared clock, turns urgent near the end and shows local time on hover.",
  tier: 1,
  sources: [
    { repo: "koryaku", path: "src/components/challenge/countdown.tsx", sha: "92a235667ef1ecfde7afa55058f29ce5cfe24b61" },
  ],
  polishNotes: [
    "Ticks on the shared, boundary-aligned useNow clock: every countdown on the page changes on the same frame from one timer.",
    "tabular-nums so the digits never shift the chip's width. Ticks change text only; nothing animates per tick.",
    "Server and hydration render the UTC end date in <time dateTime>, then swap to time left, with no hydration mismatch.",
    "Urgency pairs the --negative colour with the text itself, so meaning never depends on colour alone.",
    "Minute precision rounds up so the last minute reads “1m left”, never “0m left”; opt into seconds with precision=\"second\".",
    "Product-specific warning colours replaced with the shadcn palette and dxbh-ui status tokens; onEnd and format hooks added.",
  ],
  props: [
    { name: "to", type: "Date | string | number", required: true, description: "When it ends." },
    { name: "precision", type: '"minute" | "second"', default: '"minute"', description: "How often it ticks." },
    { name: "urgentWithin", type: "number", default: "172800000", description: "Ms left below which the chip turns urgent (48h)." },
    { name: "endedLabel", type: "string", default: '"Ended"', description: "Shown once the time has passed." },
    { name: "format", type: "(msLeft: number) => string", description: "Replace the remaining-time text." },
    { name: "onEnd", type: "() => void", description: "Called once when it reaches zero while mounted." },
    { name: "hideIcon", type: "boolean", default: "false", description: "Hide the clock icon." },
  ],
});
