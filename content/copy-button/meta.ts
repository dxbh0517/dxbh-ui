import { defineMeta } from "../types";

export const meta = defineMeta({
  slug: "copy-button",
  title: "Copy Button",
  description:
    "Copies text to the clipboard. The icon morphs from copy to check with a blurred cross-fade, the button presses to 0.97, and screen readers hear a polite “Copied”.",
  tier: 1,
  sources: [{ repo: "anidub", path: "apps/web/src/components/ui/copy-button.tsx", sha: "a950c627a6ae4ec00e429eac437b00a654414d05" }],
  polishNotes: [
    "Analytics coupling removed; an onCopy callback reports the copied text instead.",
    "Icon swap is a cross-fade with 2px blur and scale 0.95 → 1, never from scale 0.",
    "Press feedback at active:scale-[0.97] with the press duration token and the dxbh-ui ease-out curve.",
    "Only transform, opacity and filter animate. Hover colour changes are instant.",
    "Result announced through an aria-live status region; the accessible name stays stable.",
    "Labelled variant stacks both labels in one grid cell so the width never jumps.",
    "Reduced motion keeps the cross-fade and drops the scale and blur.",
    "Falls back to execCommand when the async clipboard is unavailable.",
  ],
  props: [
    { name: "value", type: "string | (() => string | Promise<string>)", required: true, description: "Text to copy, or a function that returns it at click time." },
    { name: "onCopy", type: "(value: string) => void", description: "Called after the text reached the clipboard." },
    { name: "onCopyError", type: "(error: unknown) => void", description: "Called when the clipboard write fails." },
    { name: "timeout", type: "number", default: "1600", description: "How long the check mark stays, in ms." },
    { name: "label", type: "string", default: '"Copy"', description: "Accessible name, and the visible text with showLabel." },
    { name: "copiedLabel", type: "string", default: '"Copied"', description: "Announced (and shown with showLabel) after copying." },
    { name: "showLabel", type: "boolean", default: "false", description: "Show the label next to the icon." },
  ],
});
