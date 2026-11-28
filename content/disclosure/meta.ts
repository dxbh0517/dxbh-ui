import { defineMeta } from "../types";

export const meta = defineMeta({
  slug: "disclosure",
  title: "Disclosure",
  description:
    "A native <details> that animates height and opacity both ways and reverses mid-flight. Wrap several in a DisclosureGroup for single-open behaviour built on the details name attribute.",
  tier: 1,
  sources: [
    { repo: "moments-website", path: "components/marketing/faq-disclosure.tsx", sha: "f1d46a9db1f156ce64a6b7eee37acd7c61717688" },
    { repo: "Apricot", path: "src/components/AboutAccordion.tsx", sha: "ec7cef65a740ce0b943154be59e87b2a491ff51e" },
  ],
  polishNotes: [
    "Native details and summary keep semantics, find-in-page and the no-JS fallback.",
    "Open and close both interpolate height with opacity, the one place dxbh-ui animates height. Clicking mid-flight reverses from the current height.",
    "Exits run about 20% faster than enters (220ms in, 180ms out) on the dxbh-ui ease-out curve.",
    "Exclusive groups use details name; the closing sibling drops the name while it animates so the browser doesn't snap it shut.",
    "Keyboard toggles (Enter, Space) are instant: keyboard actions never animate.",
    "The chevron rotates with ease-out as soon as the state flips, not when the close finishes.",
    "Reduced motion keeps an opacity fade and drops height and rotation.",
    "Summary presses to 0.98 and shows a focus-visible ring. Answers take any ReactNode, not just a string.",
    "Apricot's Radix accordion and its brand colours are replaced by native elements and the shadcn palette.",
  ],
  props: [
    { name: "summary", type: "ReactNode", required: true, description: "The always-visible row, such as a question." },
    { name: "children", type: "ReactNode", required: true, description: "The revealed content." },
    { name: "defaultOpen", type: "boolean", default: "false", description: "Open on first render, including on the server." },
    { name: "onOpenChange", type: "(open: boolean) => void", description: "Called when it starts opening or closing." },
    { name: "name", type: "string", description: "Native exclusive group name when used without DisclosureGroup (siblings close without animation)." },
    { name: "contentClassName", type: "string", description: "Classes for the content wrapper." },
    { name: "DisclosureGroup.name", type: "string", default: "generated", description: "Shared details name for the group's items." },
  ],
});
