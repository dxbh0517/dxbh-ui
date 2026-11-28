import { defineMeta } from "../types";

export const meta = defineMeta({
  slug: "masonry-lightbox",
  title: "Masonry Lightbox",
  description:
    "A masonry grid of photos. Tap one and it grows out of its tile into a lightbox over a thick material; close it and it flies back along the same path, or swipe it down and let go.",
  tier: 2,
  sources: [{ repo: "Apricot", path: "src/components/GalleryMasonry.tsx", sha: "ec7cef65a740ce0b943154be59e87b2a491ff51e" }],
  polishNotes: [
    "Brand colours, logos and the hover lift removed; the grid and the lightbox use the shadcn palette and dxbh-ui tokens only.",
    "FLIP open: the photo starts exactly over its tile (measured before first paint) and springs to its open rect. Close re-measures the tile and returns along the same path, about 15% quicker.",
    "The tile hides while its photo is lifted out, so there is only ever one copy on screen.",
    "Swipe down to dismiss: 1:1 tracking after a 10px hysteresis, rubber-band upwards, the backdrop fades and the photo shrinks with the pull.",
    "Commit or cancel comes from the release velocity's sign and projected rest point, not from the position alone. A dismiss hands the release velocity to the spring, so the photo keeps moving the way it was thrown.",
    "Interruptible: grab the photo while it springs back, or tap its tile while it flies home, and it turns around from where it is.",
    "One pointer owns the gesture; a second finger is ignored, and a drag never also counts as a backdrop tap.",
    "Thick material backdrop (material-regular) in place of a tinted scrim; controls on it are solid tints, never a second translucent layer.",
    "Dialog semantics, focus moves to Close, Tab is trapped, Escape closes, focus returns to the tile of the photo you were on.",
    "Arrow keys and buttons change photos instantly; the matching tile is kept on screen so closing has somewhere to land. Neighbours are preloaded.",
    "Scroll is locked with scrollbar compensation so the grid never shifts sideways.",
    "Reduced motion: no flight; the whole layer cross-fades in and out.",
  ],
  props: [
    { name: "items", type: "MasonryLightboxItem[]", required: true, description: "Photos: src, alt, width, height, and optional thumb, thumbSrcSet, caption." },
    { name: "label", type: "string", default: '"Photo gallery"', description: "Accessible name for the grid." },
    { name: "sizes", type: "string", description: "sizes attribute for the tile images." },
    { name: "className", type: "string", description: "Masonry container classes; defaults to columns-2 sm:columns-3." },
    { name: "onOpenChange", type: "(index: number | null) => void", description: "Fires with the open index, or null once fully closed." },
  ],
});
