import { defineMeta } from "../types";

export const meta = defineMeta({
  slug: "reveal",
  title: "Reveal",
  description:
    "Fades content up 12px as it scrolls into view. Runs on a CSS view timeline where supported, falls back to an IntersectionObserver, staggers groups 50ms apart, and stays still under reduced motion.",
  tier: 1,
  sources: [
    { repo: "moments-website", path: "components/marketing/scroll-reveal.tsx", sha: "f1d46a9db1f156ce64a6b7eee37acd7c61717688" },
    { repo: "aurora", path: "components/main/reveal.tsx", sha: "b587f6607059dff3f4fc1f20e06b7dcd9968d8fa" },
    { repo: "auptera-nuxt", path: "src/components/RevealGrid.tsx", sha: "eebdbfeb726aec66380ef341438ae617f8cb00a7" },
  ],
  polishNotes: [
    "Three reveals consolidated into one: the CSS scroll-driven version, a motion/react whileInView and a GSAP stagger grid. Zero npm dependencies.",
    "Visible by default. Without JS, or before hydration, content is simply there; motion is progressive enhancement.",
    "View timeline first, so supporting browsers run it on the compositor with no JS. Others get a one-shot IntersectionObserver.",
    "Anything already on screen at hydration is left alone instead of being hidden and re-shown.",
    "Travel cut from 40–44px with 10px blur to a 12px rise with opacity, on the dxbh-ui ease-out curve. Blur is gone: it's expensive while scrolling.",
    "RevealGroup staggers children 50ms apart (stagger prop, 40–60ms reads as one gesture) and stops adding delay after six items so long lists never wait.",
    "Reduced motion means none: no fade, no rise. The OS setting and data-reduce-motion on <html> both count.",
    "The stylesheet is a React 19 hoisted <style>, rendered once however many Reveals mount. No global CSS to install.",
    "Brand easing and copy removed.",
  ],
  props: [
    { name: "as", type: "ElementType", default: '"div"', description: "Element to render." },
    { name: "index", type: "number", description: "Position in a staggered sequence. RevealGroup sets it." },
    { name: "stagger", type: "number", default: "50", description: "Delay between items in ms." },
    { name: "distance", type: "number", default: "12", description: "Rise distance in px." },
    { name: "RevealGroup.as / itemAs", type: "ElementType", default: '"div"', description: "Container and per-child wrapper elements, e.g. ul and li." },
    { name: "RevealGroup.itemClassName", type: "string", description: "Class for each child wrapper." },
  ],
});
