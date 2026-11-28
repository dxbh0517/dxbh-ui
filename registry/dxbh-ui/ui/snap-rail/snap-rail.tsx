"use client";

import {
  Children,
  useCallback,
  useEffect,
  useRef,
  useState,
  type FocusEvent,
  type HTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useSnapTrack } from "@/registry/dxbh-ui/hooks/use-snap-track";
import { cn } from "@/registry/dxbh-ui/lib/utils";

export type SnapRailProps = Omit<HTMLAttributes<HTMLElement>, "children" | "onChange"> & {
  /** One slide per child. Any content works: cards, links, buttons. */
  children: ReactNode;
  /** Accessible name for the rail, e.g. "Featured collections". */
  label: string;
  /** Space before the first and after the last slide, in px. Slides snap to this inset. */
  gutter?: number;
  /** Space between slides, in px. */
  gap?: number;
  /** Width of the edge fade where slides run under the viewport edge, in px. */
  fade?: number;
  /** Move at most one snap point per flick, like a paging scroll view. */
  paged?: boolean;
  /** Show previous / next buttons under the rail. */
  controls?: boolean;
  /** Fires when the rail settles on a new snap point. */
  onIndexChange?: (index: number) => void;
  /** Class names for the moving track (the flex row of slides). */
  trackClassName?: string;
};

// Snap points are the offsets that line each slide up with the gutter,
// clamped so the last slides never pull the end of the track off the edge.
// Clamping makes the final few slides share one point, so duplicates collapse.
function measureSnaps(viewport: HTMLElement | null, track: HTMLElement | null, slides: (HTMLElement | null)[], gutter: number) {
  const vw = viewport?.clientWidth ?? 0;
  const tw = track?.scrollWidth ?? 0;
  const min = Math.min(0, vw - tw);
  const points: number[] = [];
  for (const el of slides) {
    if (!el) continue;
    const x = Math.round(Math.max(min, Math.min(0, -(el.offsetLeft - gutter))));
    if (points.length === 0 || points[points.length - 1] !== x) points.push(x);
  }
  return points.length ? points : [0];
}

const maskFor = (fade: number, start: boolean, end: boolean) =>
  `linear-gradient(to right, ${start ? "#000" : "transparent"}, #000 ${fade}px, #000 calc(100% - ${fade}px), ${end ? "#000" : "transparent"})`;

const arrow =
  "inline-flex size-9 cursor-pointer items-center justify-center rounded-full border bg-background text-foreground outline-none " +
  "transition-transform duration-(--duration-press,120ms) ease-out active:scale-[0.97] " +
  "hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-40 [&>svg]:size-4";

/**
 * A horizontal rail of slides you can drag, flick, wheel, arrow-key or button
 * through. Built on useSnapTrack: 1:1 tracking, velocity handoff, projection,
 * rubber-banding, one pointer at a time, and instant settles under reduced motion.
 */
export function SnapRail({
  children,
  label,
  gutter = 24,
  gap = 12,
  fade = 32,
  paged = false,
  controls = true,
  onIndexChange,
  className,
  trackClassName,
  ...props
}: SnapRailProps) {
  const slides = useRef<(HTMLDivElement | null)[]>([]);
  const items = Children.toArray(children);
  const [index, setIndex] = useState(0);
  const [count, setCount] = useState(1);
  const edges = useRef({ start: true, end: false });
  const maskRef = useRef<HTMLDivElement>(null);
  const onIndexChangeRef = useRef(onIndexChange);
  useEffect(() => {
    onIndexChangeRef.current = onIndexChange;
  });

  const snaps = () => measureSnaps(viewportRef.current, trackRef.current, slides.current, gutter);

  // The mask only changes at the ends, so it is written straight to the
  // element when an edge flips, never through React on every frame.
  const paintEdges = (x: number, force = false) => {
    const mask = maskRef.current;
    if (!mask) return;
    const points = snaps();
    const start = x >= Math.max(...points) - 0.5;
    const end = x <= Math.min(...points) + 0.5;
    if (!force && start === edges.current.start && end === edges.current.end) return;
    edges.current = { start, end };
    const image = maskFor(fade, start, end);
    mask.style.maskImage = image;
    mask.style.webkitMaskImage = image;
  };

  const { viewportRef, trackRef, goTo, getIndex, bind } = useSnapTrack({
    snaps,
    paged,
    onMove: (x) => paintEdges(x),
    onIndex: (i) => {
      setIndex(i);
      onIndexChangeRef.current?.(i);
    },
  });

  // Count snap points (not slides) so the buttons disable at the real ends.
  useEffect(() => {
    const viewport = viewportRef.current;
    const measure = () => {
      const points = snaps();
      setCount(points.length);
      paintEdges(points[Math.min(getIndex(), points.length - 1)] ?? 0, true);
    };
    measure();
    if (typeof ResizeObserver === "undefined" || !viewport) return;
    const ro = new ResizeObserver(measure);
    ro.observe(viewport);
    if (trackRef.current) ro.observe(trackRef.current);
    return () => ro.disconnect();
    // snaps reads refs only; re-measure when the slides or spacing change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items.length, gutter, gap, fade]);

  const step = useCallback(
    (delta: number) => {
      const next = Math.max(0, Math.min(count - 1, getIndex() + delta));
      if (next !== getIndex()) goTo(next);
    },
    [count, getIndex, goTo],
  );

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    // Only when the rail itself has focus; arrows inside a slide's own
    // control (a text field, a slider) belong to that control.
    if (e.target !== e.currentTarget) return;
    if (e.key === "ArrowRight") step(1);
    else if (e.key === "ArrowLeft") step(-1);
    else if (e.key === "Home") goTo(0);
    else if (e.key === "End") goTo(count - 1);
    else return;
    e.preventDefault();
  };

  // Tabbing into an off-screen slide brings it into view.
  const onFocus = (e: FocusEvent<HTMLDivElement>) => {
    const viewport = viewportRef.current;
    if (!viewport || e.target === e.currentTarget) return;
    const slide = slides.current.findIndex((el) => el?.contains(e.target as Node));
    const el = slides.current[slide];
    if (!el) return;
    const points = snaps();
    const current = points[getIndex()] ?? 0;
    const left = el.offsetLeft + current;
    const right = left + el.offsetWidth;
    if (left >= 0 && right <= viewport.clientWidth) return;
    const want = -(el.offsetLeft - gutter);
    const nearest = points.reduce((best, p, i) => (Math.abs(p - want) < Math.abs(points[best] - want) ? i : best), 0);
    goTo(nearest);
  };

  const atStart = index <= 0;
  const atEnd = index >= count - 1;

  return (
    <section aria-roledescription="carousel" aria-label={label} className={cn("relative w-full min-w-0", className)} {...props}>
      {/* The ring lives outside the mask so the faded edges never eat it. */}
      <div className="rounded-lg has-[[data-rail-viewport]:focus-visible]:ring-2 has-[[data-rail-viewport]:focus-visible]:ring-ring/50">
        <div
          ref={maskRef}
          style={{ maskImage: maskFor(fade, true, false), WebkitMaskImage: maskFor(fade, true, false) }}
        >
          <div
            ref={viewportRef}
            {...bind}
            tabIndex={0}
            data-rail-viewport=""
            role="group"
            aria-label={`${label}, use arrow keys to move`}
            onKeyDown={onKeyDown}
            onFocus={onFocus}
            className="relative cursor-grab touch-pan-y overflow-x-clip outline-none select-none active:cursor-grabbing"
          >
            <div
              ref={trackRef}
              className={cn("flex w-max items-stretch py-2 will-change-transform", trackClassName)}
              style={{ paddingInline: gutter, gap }}
            >
              {items.map((child, i) => (
                <div
                  key={(child as { key?: string | null }).key ?? i}
                  ref={(el) => {
                    slides.current[i] = el;
                  }}
                  role="group"
                  aria-roledescription="slide"
                  aria-label={`${i + 1} of ${items.length}`}
                  // Images inside slides would otherwise start a native drag.
                  onDragStart={(e) => e.preventDefault()}
                  className="shrink-0"
                >
                  {child}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {controls && count > 1 ? (
        <div className="mt-3 flex items-center justify-end gap-2" style={{ paddingInline: gutter }}>
          <span className="mr-auto text-xs text-muted-foreground tabular-nums" aria-hidden="true">
            {index + 1} / {count}
          </span>
          <button type="button" className={arrow} onClick={() => step(-1)} disabled={atStart} aria-label="Previous">
            <ChevronLeft />
          </button>
          <button type="button" className={arrow} onClick={() => step(1)} disabled={atEnd} aria-label="Next">
            <ChevronRight />
          </button>
        </div>
      ) : null}
      <span role="status" aria-live="polite" className="sr-only">
        {count > 1 ? `Position ${index + 1} of ${count}` : ""}
      </span>
    </section>
  );
}
