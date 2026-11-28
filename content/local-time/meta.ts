import { defineMeta } from "../types";

export const meta = defineMeta({
  slug: "local-time",
  title: "Local Time",
  description:
    "Shows a timestamp in the viewer's own time zone, or as “5 minutes ago”. The server renders UTC inside <time dateTime>, so the first paint and crawlers get a real date, then the text swaps after hydration.",
  tier: 1,
  sources: [{ repo: "anidub", path: "apps/web/src/components/local-time.tsx", sha: "a950c627a6ae4ec00e429eac437b00a654414d05" }],
  polishNotes: [
    "Renders a semantic <time dateTime> instead of a span with suppressHydrationWarning.",
    "The UTC fallback is built by hand so Node and every browser produce identical markup, and it carries the same fields as the local text.",
    "Hydration-safe through useClientValue; RelativeTime ticks on the shared useNow minute clock, so many timestamps share one timer.",
    "tabular-nums keeps digits from jittering. Text changes without animation.",
    "Locale and Intl options are props instead of a hard-coded en-US.",
    "Invalid dates render nothing rather than “Invalid Date”.",
  ],
  props: [
    { name: "value", type: "Date | string | number", required: true, description: "A Date, an ISO string or epoch ms." },
    { name: "format", type: '"time" | "date" | "datetime"', default: '"datetime"', description: "Which fields to show (LocalTime)." },
    { name: "locale", type: "string", description: "BCP 47 locale for the hydrated text. Defaults to the viewer's." },
    { name: "options", type: "Intl.DateTimeFormatOptions", description: "Full control over the hydrated text; overrides format (LocalTime)." },
  ],
});
