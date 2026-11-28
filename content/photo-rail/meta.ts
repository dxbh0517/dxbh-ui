import { defineMeta } from "../types";

export const meta = defineMeta({
  slug: "photo-rail",
  title: "Photo Rail",
  description:
    "A fanned rail of overlapping photo cards for a hero. The centre card is largest, the rest tilt alternately, and each straightens and lifts under a fine pointer.",
  tier: 2,
  sources: [
    { repo: "moments-website", path: "components/marketing/hero-photo-rail.tsx", sha: "f1d46a9db1f156ce64a6b7eee37acd7c61717688" },
  ],
  polishNotes: [
    "Photos, alt text and the image element come in through props; renderImage replaces the hard-wired next/image.",
    "Any number of cards: size, tilt, offset and stacking derive from distance to the centre, deterministically so server and client agree.",
    "Brand blobs, brand shadows, the sticker and the live badge are gone. Overlays go in as children.",
    "Entrance animates transform only, never opacity, so a rail holding the LCP image doesn't delay it.",
    "Static tilt and offset use the individual rotate and translate properties; the entrance owns transform, so they never fight.",
    "Hover transitions only scale and rotate with the popover duration and dxbh-ui ease-out. Tailwind's hover: keeps it off touch screens.",
    "The infinite float loop was removed: a hero seen on every visit shouldn't bob forever.",
    "Card width defaults to min(15rem, 22vw) so five cards fit at 390px with no horizontal scroll.",
    "Reduced motion: no entrance, instant hover.",
  ],
  props: [
    { name: "photos", type: "{ src: string; alt: string }[]", required: true, description: "Photos in display order. Odd counts centre best." },
    { name: "renderImage", type: "(photo, index) => ReactNode", description: "Render the image yourself, e.g. next/image with fill. Defaults to <img>." },
    { name: "entrance", type: "boolean", default: "true", description: "Play the one-time staggered rise on mount." },
    { name: "cardSize", type: "string", default: '"min(15rem, 22vw)"', description: "Width of the centre card; the rest scale from it." },
    { name: "children", type: "ReactNode", description: "Overlays positioned against the rail." },
  ],
});
