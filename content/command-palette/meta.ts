import { defineMeta } from "../types";

export const meta = defineMeta({
  slug: "command-palette",
  title: "Command Palette",
  description:
    "A grouped command list behind ⌘K and /. Keyboard opens are instant; a click gets a 150ms scale from 0.96. The panel is a translucent material over a dim scrim, with a focus trap, scroll lock and focus return.",
  tier: 1,
  sources: [
    { repo: "portfolio", path: "src/components/CommandPalette.tsx", sha: "466696b9fc686f323ddf24714baed547a4bb9c87" },
    { repo: "anidub", path: "apps/web/src/components/spotlight-search.tsx", sha: "a950c627a6ae4ec00e429eac437b00a654414d05" },
    { repo: "Vesrelle", path: "components/layout/command-palette.tsx", sha: "4619651f805b58c148c5a8eb9a4148ed261bb38e" },
  ],
  polishNotes: [
    "cmdk, Radix Dialog, next/link, next/navigation and react-icons removed; one dependency-free file with lucide icons.",
    "Commands, routes, easter eggs and contact details stripped; callers pass groups, onSelect and an optional renderItem.",
    "Opens from the keyboard (⌘K, /, Enter on a trigger) skip motion entirely. Pointer opens scale 0.96 → 1 with opacity in 150ms; exits take 100ms.",
    "Modal, so it stays centred: no transform-origin offset. Never scales from 0.",
    "The active row highlight follows arrow keys and pointer with no transition.",
    "Material panel paired with a dim scrim, the modal-task pairing from POLISH §7.",
    "Focus trap, body scroll lock with scrollbar compensation, and focus returned to whatever opened it.",
    "Combobox + listbox semantics with aria-activedescendant; result count announced politely.",
    "Reduced motion keeps the fade and drops the scale.",
  ],
  props: [
    { name: "groups", type: "CommandGroup[]", required: true, description: "Headings and their items. Empty groups hide while filtering." },
    { name: "onSelect", type: "(item: CommandItem) => void", description: "Called with the chosen item, after the item's own onSelect." },
    { name: "renderItem", type: "(item, { active, query }) => ReactNode", description: "Replace a row's contents. The row keeps its role and highlight." },
    { name: "open", type: "boolean", description: "Controlled open state." },
    { name: "defaultOpen", type: "boolean", default: "false", description: "Initial state when uncontrolled." },
    { name: "onOpenChange", type: "(open: boolean) => void", description: "Called when the palette asks to open or close." },
    { name: "filter", type: "(item, query, group) => boolean", description: "Custom matching. Defaults to every word in label, hint, keywords or heading." },
    { name: "shortcut", type: "boolean", default: "true", description: "Toggle with ⌘K / Ctrl+K." },
    { name: "slashShortcut", type: "boolean", default: "true", description: "Open with / when focus is outside a text field." },
    { name: "closeOnSelect", type: "boolean", default: "true", description: "Close after choosing an item." },
    { name: "label", type: "string", default: '"Command palette"', description: "Accessible name of the dialog." },
    { name: "placeholder", type: "string", default: '"Type a command or search…"', description: "Search field placeholder." },
    { name: "empty", type: "ReactNode | ((query: string) => ReactNode)", default: '"No results"', description: "Shown when nothing matches." },
    { name: "footer", type: "ReactNode", description: "Replaces the key legend. Pass null to hide it." },
  ],
});
