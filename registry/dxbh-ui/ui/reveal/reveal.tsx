"use client";

import {
  Children,
  useEffect,
  useRef,
  type CSSProperties,
  type ElementType,
  type HTMLAttributes,
  type ReactNode,
} from "react";
import { cn } from "@/registry/dxbh-ui/lib/utils";
import { prefersReducedMotion } from "@/registry/dxbh-ui/hooks/use-reduced-motion";

// One stylesheet for every Reveal on the page. React 19 hoists a <style> with
// `href` + `precedence` into <head> and renders it once, however many Reveals
// mount, so the item ships no global CSS.
//
// Content is visible by default. Motion is progressive enhancement:
//   1. Browsers with scroll-driven animations scrub opacity and a 12px rise
//      against the element's own view timeline. No JS runs.
//   2. Others get an IntersectionObserver that flips data-reveal from
//      "hidden" to "shown" once, behind a transition.
//   3. Reduced motion (OS setting or data-reduce-motion on <html>) gets the
//      content as-is. Nothing moves, nothing fades.
const STYLES = `
@keyframes dxbh-ui-reveal {
  from { opacity: 0; transform: translateY(calc(var(--reveal-distance, 12px) * var(--motion-distance, 1))); }
}
@media (prefers-reduced-motion: no-preference) {
  @supports (animation-timeline: view()) {
    :root:not([data-reduce-motion]) [data-reveal] {
      animation-name: dxbh-ui-reveal;
      animation-duration: auto;
      animation-fill-mode: both;
      animation-timing-function: var(--ease-out, cubic-bezier(0.23, 1, 0.32, 1));
      animation-timeline: view();
      animation-range:
        entry calc(var(--reveal-start, 10%) + var(--i, 0) * var(--reveal-step, 5%))
        entry calc(var(--reveal-end, 60%) + var(--i, 0) * var(--reveal-step, 5%));
    }
  }
  :root:not([data-reduce-motion]) [data-reveal="hidden"],
  :root:not([data-reduce-motion]) [data-reveal="shown"] {
    transition-property: opacity, transform;
    transition-duration: var(--reveal-duration, 400ms);
    transition-timing-function: var(--ease-out, cubic-bezier(0.23, 1, 0.32, 1));
    transition-delay: calc(var(--i, 0) * var(--reveal-stagger, 50ms));
  }
  :root:not([data-reduce-motion]) [data-reveal="hidden"] {
    opacity: 0;
    transform: translateY(calc(var(--reveal-distance, 12px) * var(--motion-distance, 1)));
  }
}
`;

/** Stagger steps stop growing after this many items so long lists never wait. */
const MAX_STEPS = 6;

const supportsViewTimeline = () =>
  typeof CSS !== "undefined" && typeof CSS.supports === "function" && CSS.supports("animation-timeline: view()");

export type RevealProps = HTMLAttributes<HTMLElement> & {
  /** Element to render. Defaults to `div`. */
  as?: ElementType;
  /** Position in a staggered group. RevealGroup sets this for you. */
  index?: number;
  /** Delay between items in the fallback path, in ms (40–60 reads as one gesture). */
  stagger?: number;
  /** Rise distance in px before reduced-motion scaling. */
  distance?: number;
};

/**
 * Fades and lifts its content 12px as it scrolls into view. Visible without JS,
 * static under reduced motion.
 */
export function Reveal({ as: Tag = "div", index, stagger, distance, className, style, ...props }: RevealProps) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || supportsViewTimeline() || prefersReducedMotion()) return;
    if (typeof IntersectionObserver === "undefined") return;

    // The first callback says where the element starts. Anything already on
    // screen stays put; hiding it now would flash content someone is reading.
    let first = true;
    const observer = new IntersectionObserver((records) => {
      const visible = records.some((r) => r.isIntersecting);
      if (first) {
        first = false;
        if (visible) return observer.disconnect();
        el.dataset.reveal = "hidden";
        return;
      }
      if (!visible) return;
      el.dataset.reveal = "shown";
      observer.disconnect();
    });
    observer.observe(el);
    return () => {
      observer.disconnect();
      el.dataset.reveal = "";
    };
  }, []);

  const vars: Record<string, string | number> = {};
  if (index !== undefined) vars["--i"] = Math.min(Math.max(index, 0), MAX_STEPS);
  if (stagger !== undefined) {
    vars["--reveal-stagger"] = `${stagger}ms`;
    // Scroll-driven mode staggers in scroll space: 50ms ≈ 5% of the entry range.
    vars["--reveal-step"] = `${stagger / 10}%`;
  }
  if (distance !== undefined) vars["--reveal-distance"] = `${distance}px`;

  return (
    <>
      <style href="dxbh-ui-reveal" precedence="default">
        {STYLES}
      </style>
      <Tag ref={ref} data-reveal="" className={className} style={{ ...vars, ...style } as CSSProperties} {...props} />
    </>
  );
}

export type RevealGroupProps = HTMLAttributes<HTMLElement> & {
  /** Container element. Defaults to `div`. */
  as?: ElementType;
  /** Element wrapping each child. Use `li` inside a `ul`. Defaults to `div`. */
  itemAs?: ElementType;
  /** Class applied to each item wrapper. */
  itemClassName?: string;
  /** Delay between items, in ms. Defaults to 50. */
  stagger?: number;
  /** Rise distance in px. */
  distance?: number;
  children?: ReactNode;
};

/** Reveals each child in turn, 50ms apart by default. */
export function RevealGroup({
  as: Tag = "div",
  itemAs = "div",
  itemClassName,
  stagger = 50,
  distance,
  children,
  className,
  ...props
}: RevealGroupProps) {
  return (
    <Tag className={cn(className)} {...props}>
      {Children.toArray(children).map((child, i) => (
        <Reveal
          key={(child as { key?: string | null })?.key ?? i}
          as={itemAs}
          index={i}
          stagger={stagger}
          distance={distance}
          className={itemClassName}
        >
          {child}
        </Reveal>
      ))}
    </Tag>
  );
}
