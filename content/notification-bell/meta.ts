import { defineMeta } from "../types";

export const meta = defineMeta({
  slug: "notification-bell",
  title: "Notification Bell",
  description:
    "A bell with an unread badge and a popover list. The panel scales from the bell's corner, the badge arrives from 0.9, and links render through your router.",
  tier: 1,
  sources: [
    { repo: "Vesrelle", path: "components/layout/notification-bell.tsx", sha: "4619651f805b58c148c5a8eb9a4148ed261bb38e" },
  ],
  polishNotes: [
    "Fetching, polling and the PATCH call removed; callers pass notifications and onMarkAllRead.",
    "react-icons replaced with lucide; next/link replaced with a renderLink prop that defaults to <a>.",
    "Brand copper and accent tints replaced with foreground/background neutrals.",
    "Panel enters in 150ms with ease-out from scale 0.96 and opacity, with transform-origin on the bell's corner. Exit takes 100ms.",
    "Badge enters from scale 0.9, never 0, and uses tabular-nums.",
    "Unread rows carry a dot, heavier weight and a screen-reader prefix, so status never depends on colour.",
    "Escape and outside presses close it; Escape returns focus to the bell. The bell's name stays stable and the count is a description.",
    "Press feedback at active:scale-[0.97]. Reduced motion keeps the fade and drops the scale.",
  ],
  props: [
    { name: "notifications", type: "Notification[]", required: true, description: "{ id, title, body?, href?, read?, time? } rows, newest first." },
    { name: "unreadCount", type: "number", description: "Badge count. Defaults to the unread rows." },
    { name: "onMarkAllRead", type: "() => void", description: "Shows a Mark all read button while anything is unread." },
    { name: "onSelect", type: "(notification: Notification) => void", description: "Called when a linked row is chosen." },
    { name: "renderLink", type: "(props: NotificationLinkProps) => ReactNode", default: "<a>", description: "Render row links with your router." },
    { name: "open", type: "boolean", description: "Controlled open state." },
    { name: "defaultOpen", type: "boolean", default: "false", description: "Initial state when uncontrolled." },
    { name: "onOpenChange", type: "(open: boolean) => void", description: "Called when the panel opens or closes." },
    { name: "align", type: '"start" | "end"', default: '"end"', description: "Edge of the bell the panel lines up with; also sets the transform origin." },
    { name: "label", type: "string", default: '"Notifications"', description: "Accessible name and panel heading." },
    { name: "max", type: "number", default: "9", description: "Badge shows max+ above this." },
    { name: "empty", type: "ReactNode", default: '"You’re all caught up"', description: "Shown with no notifications." },
  ],
});
