import { defineMeta } from "../types";

export const meta = defineMeta({
  slug: "page-states",
  title: "Page States",
  description:
    "Empty, error and loading states that share one shell. The retry action is a render prop so it can be your own button, and the skeleton shimmer is a linear, transform-only sweep that stops under reduced motion.",
  tier: 1,
  sources: [
    { repo: "Kanshelf", path: "web/src/components/kanshelf/page-states.tsx", sha: "e889ab68f8ad16997e03624407f52accbf6c3084" },
    { repo: "Kanshelf", path: "web/src/components/ui/skeleton.tsx", sha: "e889ab68f8ad16997e03624407f52accbf6c3084" },
  ],
  polishNotes: [
    "No shadcn Button dependency: ErrorState renders a plain button with a 0.97 press, or hands its props to renderAction for your own.",
    "Error and loading regions announce politely through role=status; the retry button reports aria-busy while it runs.",
    "States fade in with @starting-style instead of tw-animate-css keyframes. Opacity only, so reduced motion keeps it.",
    "Skeleton shimmer is linear, moves by transform rather than background-position, and stops under reduced motion (the flat block stays).",
    "The retry spinner stops under reduced motion.",
    "Serif heading and product copy replaced with neutral defaults from the shadcn palette.",
  ],
  props: [
    { name: "EmptyState.title", type: "ReactNode", required: true, description: "The one-line headline." },
    { name: "EmptyState.action", type: "ReactNode", description: "One call to action: your own button or link." },
    { name: "icon / description / compact", type: "ReactNode / ReactNode / boolean", description: "Decorative icon, supporting line, and tighter padding (both states)." },
    { name: "ErrorState.onRetry", type: "() => void", description: "Shows a retry action when set." },
    { name: "ErrorState.retrying", type: "boolean", default: "false", description: "Disables the action and spins its icon." },
    { name: "ErrorState.renderAction", type: "(props: RetryActionProps) => ReactNode", description: "Render the retry with your own button: spread the props onto it." },
    { name: "LoadingState.rows", type: "number", default: "3", description: "Placeholder rows when no children are given." },
    { name: "LoadingState.label", type: "string", default: '"Loading"', description: "Announced to screen readers." },
  ],
});
