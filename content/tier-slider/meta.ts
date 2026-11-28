import { defineMeta } from "../types";

export const meta = defineMeta({
  slug: "tier-slider",
  title: "Tier Slider",
  description:
    "Pick a quantity from fixed price tiers with a native range input. The thumb rests only on tier stops and the price cross-fades between them.",
  tier: 1,
  sources: [{ repo: "moments-website", path: "components/billing/seating-pricing-slider.tsx", sha: "f1d46a9db1f156ce64a6b7eee37acd7c61717688" }],
  polishNotes: [
    "Radix slider replaced by a native <input type=\"range\"> over tier indices. Keyboard, touch and form support come from the platform.",
    "Pricing rules moved out of the component into a tiers[] config. Product branding and pricing copy removed; the demo uses neutral seat tiers.",
    "Every price stays mounted in one grid cell and cross-fades with 2px of blur, so a change reads as one number morphing. Transitions retarget mid-fade.",
    "Keyboard steps and reduced motion swap the price instantly.",
    "The thumb presses to 0.97 on pointer-down with the press token and --ease-out.",
    "Values and prices use tabular-nums. aria-valuetext carries both (\"25 seats, $45\"), so the price isn't a chatty live region while dragging.",
    "The track fill is a gradient on the input itself, so no child recalculates styles.",
    "The 44px input height keeps the touch target large.",
  ],
  props: [
    { name: "tiers", type: "{ value: number; price: number | string; caption?: ReactNode }[]", required: true, description: "Stops in ascending order." },
    { name: "label", type: "ReactNode", required: true, description: "Visible label and accessible name." },
    { name: "value", type: "number", description: "Selected tier value when controlled. Snaps up to the next tier." },
    { name: "defaultValue", type: "number", default: "first tier", description: "Initial value when uncontrolled." },
    { name: "onValueChange", type: "(value: number, tier: Tier) => void", description: "Called when the thumb lands on another tier." },
    { name: "formatValue", type: "(value: number) => string", default: "toLocaleString", description: "Formats tier values." },
    { name: "formatPrice", type: "(price: number) => string", default: "whole USD", description: "Formats numeric prices." },
    { name: "hint", type: "ReactNode", description: "Description linked with aria-describedby." },
    { name: "name", type: "string", description: "Submits the selected tier value with a form." },
    { name: "disabled", type: "boolean", default: "false", description: "Disables the input." },
  ],
});
