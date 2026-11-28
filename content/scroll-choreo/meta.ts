import { defineMeta } from "../types";

export const meta = defineMeta({
  slug: "scroll-choreo",
  title: "Scroll Choreo",
  description:
    "The heavy alternative to Reveal. One GSAP ScrollTrigger controller for a whole section: batched rises, clip-path media reveals, scrubbed parallax and hairline draws, opted into with data-choreo attributes. Needs gsap.",
  tier: 2,
  sources: [
    { repo: "anchor", path: "src/components/motion/PageMotion.tsx", sha: "aec8105d3f8500fc0ef35af12fc102bda074bebc" },
  ],
  polishNotes: [
    "Use Reveal first. Reach for this only when a page needs clip-path reveals, scrub and batching together and ~45kB of gsap is worth it.",
    "gsap is a dependency of this item alone; no other dxbh-ui item pulls it in.",
    "Scoped to its own subtree instead of the whole document, and opted into with data-choreo so it never collides with Reveal's data-reveal.",
    "Content is visible until the controller mounts; initial states are set only inside the no-preference media query.",
    "Reduced motion skips everything through gsap.matchMedia, and the data-reduce-motion switch rebuilds it on change. Nothing hides, nothing moves.",
    "Media opens with clip-path inset (bottom edge up) while the image settles from 1.08, not 1.12; clip-path and scale props are cleared afterwards.",
    "Eases are the nearest gsap built-ins to dxbh-ui's curves: expo.out for enters, power4.inOut for on-screen movement.",
    "next/navigation and SplitText removed: refreshKey rebuilds triggers on route change, and a scroller prop supports scroll containers.",
    "Client copy, brand and route coupling stripped.",
  ],
  props: [
    { name: "data-choreo", type: '"rise" | "clip" | "parallax" | "draw"', description: "Set on descendants to opt in. Space-separate to combine." },
    { name: "data-choreo-amount", type: "number", default: "8", description: "Parallax travel in yPercent each way." },
    { name: "data-choreo-target", type: "attribute", description: "The child that moves for parallax, or scales for clip." },
    { name: "as", type: "ElementType", default: '"div"', description: "Element to render." },
    { name: "scroller", type: "Element | string", description: "Scroll container to watch when it isn't the window." },
    { name: "refreshKey", type: "unknown", description: "Change it to rebuild every trigger, e.g. the pathname." },
  ],
});
