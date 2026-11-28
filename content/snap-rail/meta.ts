import { defineMeta } from "../types";

export const meta = defineMeta({
  slug: "snap-rail",
  title: "Snap Rail",
  description:
    "A horizontal rail of any content. Drag it, flick it, wheel it or use the arrow keys; it settles on the nearest slide with a spring that keeps your release velocity, and fades out where slides run under the edge.",
  tier: 2,
  sources: [{ repo: "Kanshelf", path: "web/src/components/home/shelf-rail.tsx", sha: "e889ab68f8ad16997e03624407f52accbf6c3084" }],
  polishNotes: [
    "Book and manga domain removed: slides are a children slot, one slide per child.",
    "Physics come from @dxbh-ui/use-snap-track: 1:1 tracking after a 10px hysteresis, grab-to-stop mid-flight, release velocity handed to the spring, momentum projection to pick the snap, rubber-banding past both ends.",
    "A flick settles with damping 0.8; a slow release settles critically damped.",
    "Multi-touch guard: a second finger is ignored while one is dragging, and a drag never fires a click on the slide under the finger.",
    "Mostly vertical drags are handed back to the page (touch-action: pan-y), so the rail never traps scrolling.",
    "Snap points are deduplicated at the end of the track, so Next disables exactly when the last slide is in view.",
    "Scroll-edge mask instead of hard edges, written to the element only when an end is reached, never per frame through React.",
    "Arrow keys, Home and End move the rail when it has focus; tabbing into an off-screen slide brings it into view. Keys retarget the same interruptible spring, so held keys never queue animations.",
    "Prev and next buttons press to 0.97 and announce the position in a polite live region.",
    "Reduced motion: every settle is instant, there is no spring.",
  ],
  props: [
    { name: "children", type: "ReactNode", required: true, description: "One slide per child." },
    { name: "label", type: "string", required: true, description: "Accessible name for the rail." },
    { name: "gutter", type: "number", default: "24", description: "Inset before the first and after the last slide; slides snap to it." },
    { name: "gap", type: "number", default: "12", description: "Space between slides, in px." },
    { name: "fade", type: "number", default: "32", description: "Width of the edge fade, in px." },
    { name: "paged", type: "boolean", default: "false", description: "Move at most one snap point per flick." },
    { name: "controls", type: "boolean", default: "true", description: "Show previous / next buttons and a position counter." },
    { name: "onIndexChange", type: "(index: number) => void", description: "Fires when the rail settles on a new snap point." },
    { name: "trackClassName", type: "string", description: "Class names for the moving flex row." },
  ],
});
