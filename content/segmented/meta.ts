import { defineMeta } from "../types";

export const meta = defineMeta({
  slug: "segmented",
  title: "Segmented",
  description:
    "A single-choice segmented control. A thumb slides under the selected segment, arrow keys move the selection, and one option is always selected.",
  tier: 1,
  sources: [{ repo: "Kanshelf", path: "web/src/components/kanshelf/segmented.tsx", sha: "e889ab68f8ad16997e03624407f52accbf6c3084" }],
  polishNotes: [
    "Base UI toggle-group dropped. It is now a role=\"radiogroup\" of role=\"radio\" buttons with a roving tabindex: Tab enters on the selected segment, and the arrow keys plus Home and End move the selection, skipping disabled options.",
    "The selected background is one thumb that slides with translateX and scaleX over 200ms on --ease-out. With equal segments the scale stays at exactly 1, so the rounded corners never stretch.",
    "Keyboard selection and resizes move the thumb instantly. Only pointer selection slides.",
    "Reduced motion (the OS setting or data-reduce-motion) moves the thumb instantly.",
    "Segments press to 0.97 on pointer-down. Text colour changes on hover are instant.",
    "Labels use tabular-nums so numeric segments keep their width.",
    "Before the thumb is measured (server render), the selected segment paints its own background, so there is no flash.",
    "Supports controlled and uncontrolled use, and a hidden input for forms.",
  ],
  props: [
    { name: "options", type: "{ value: T; label: ReactNode; disabled?: boolean }[]", required: true, description: "Segments in order." },
    { name: "label", type: "string", required: true, description: "Accessible name for the radio group." },
    { name: "value", type: "T", description: "Selected value when controlled." },
    { name: "defaultValue", type: "T", default: "first enabled option", description: "Initial value when uncontrolled." },
    { name: "onValueChange", type: "(value: T) => void", description: "Called when the selection changes." },
    { name: "size", type: '"sm" | "default"', default: '"default"', description: "Segment height and padding." },
    { name: "name", type: "string", description: "Submits the value with a form." },
    { name: "disabled", type: "boolean", default: "false", description: "Disables every segment." },
  ],
});
