import { defineMeta } from "../types";

export const meta = defineMeta({
  slug: "parallax-gallery",
  title: "Parallax Gallery",
  description:
    "Photo columns that drift at different speeds as the section scrolls past, so a flat grid reads as depth. Pure CSS scroll-driven animation; still under reduced motion.",
  tier: 2,
  sources: [
    { repo: "moments-website", path: "components/marketing/gallery-parallax-section.tsx", sha: "f1d46a9db1f156ce64a6b7eee37acd7c61717688" },
  ],
  polishNotes: [
    "Generalised from a marketing section: photos come in as props, are dealt round-robin into any number of columns, and render through renderImage instead of next/image.",
    "Section copy, brand blooms, brand shadows and heart counts removed. Captions are optional.",
    "Drift is a CSS view-timeline animation on transform only: compositor work, no scroll listeners, no JS.",
    "Linear timing on purpose: parallax tracks the scroll position 1:1, and easing it would make the columns feel detached from the finger.",
    "Travel multiplies by --motion-distance; reduced motion, the data-reduce-motion switch and browsers without view timelines all get the static grid.",
    "Every column stays on narrow screens instead of hiding one and dropping its photos. Gaps tighten under sm.",
    "overflow: clip contains the drift without creating a scroll container that would capture the timeline.",
  ],
  props: [
    { name: "photos", type: "{ src: string; alt: string; caption?: ReactNode }[]", required: true, description: "Photos in reading order." },
    { name: "columns", type: "number", default: "3", description: "Column count. Photos are dealt left to right." },
    { name: "drift", type: "{ from: number; to: number }[]", default: "[30→-40, 90→-110, 10→-25]", description: "Travel per column in px, repeating." },
    { name: "renderImage", type: "(photo, index) => ReactNode", description: "Render the image yourself. Defaults to a lazy <img>." },
  ],
});
