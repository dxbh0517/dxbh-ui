"use client";

import { useCallback, useEffect, useLayoutEffect, useRef } from "react";
import { prefersReducedMotion } from "@/registry/dxbh-ui/hooks/use-reduced-motion";
import { createSpring, project, rubberband, type Spring, type SpringOptions } from "@/registry/dxbh-ui/lib/spring";

// A horizontal track you can drag, flick and wheel: 1:1 tracking, springs
// that start from the on-screen value, release velocity handed to the spring,
// momentum projection to choose the snap point, and rubber-banding past the
// ends. Under reduced motion every settle is instant.

type Drag = {
  id: number;
  from: number;
  startX: number;
  startY: number;
  origin: number;
  dragging: boolean;
  history: { x: number; t: number }[];
};

export type UseSnapTrackOptions = {
  /** Track offsets (0 and negatives) it may rest on, in order. Read lazily. */
  snaps: () => number[];
  /** Fires when a gesture, wheel or `goTo` settles on a snap point. */
  onIndex?: (index: number) => void;
  /** Fires every frame with the track offset. */
  onMove?: (x: number) => void;
  /** Move at most one snap point per gesture, like a paging scroll view. */
  paged?: boolean;
  /** Pixels of movement before a press becomes a drag. */
  hysteresis?: number;
};

const nearest = (points: number[], x: number) =>
  points.reduce((best, p, i) => (Math.abs(p - x) < Math.abs(points[best] - x) ? i : best), 0);

/** Pointer release velocity in px/s from the last 100ms of movement. */
export function releaseVelocity(history: { x: number; t: number }[], now: number, window = 100) {
  const recent = history.filter((p) => now - p.t < window);
  const first = recent[0];
  const last = recent[recent.length - 1];
  return first && last && last.t > first.t ? ((last.x - first.x) / (last.t - first.t)) * 1000 : 0;
}

export function useSnapTrack({ snaps, onIndex, onMove, paged = false, hysteresis = 10 }: UseSnapTrackOptions) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const spring = useRef<Spring | null>(null);
  const drag = useRef<Drag | null>(null);
  const suppressClick = useRef(false);
  const index = useRef(0);
  const callbacks = useRef({ snaps, onIndex, onMove });
  useLayoutEffect(() => {
    callbacks.current = { snaps, onIndex, onMove };
  });

  const bounds = () => {
    const points = callbacks.current.snaps();
    return { points, min: Math.min(...points), max: Math.max(...points) };
  };

  const goTo = useCallback((i: number, options?: SpringOptions) => {
    const { points } = bounds();
    const clamped = Math.max(0, Math.min(points.length - 1, i));
    index.current = clamped;
    spring.current?.to(points[clamped] ?? 0, options);
    callbacks.current.onIndex?.(clamped);
  }, []);

  useEffect(() => {
    const s = createSpring(
      (x) => {
        if (trackRef.current) trackRef.current.style.transform = `translate3d(${x}px,0,0)`;
        callbacks.current.onMove?.(x);
      },
      { reducedMotion: prefersReducedMotion },
    );
    spring.current = s;

    const viewport = viewportRef.current;
    if (!viewport) return () => s.stop();

    // Keep the resting point valid when the layout changes width.
    const ro = new ResizeObserver(() => {
      const { points } = bounds();
      s.set(points[Math.min(index.current, points.length - 1)] ?? 0);
    });
    ro.observe(viewport);

    // Horizontal wheel and trackpad: follow 1:1, then snap once input stops.
    let idle = 0;
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault();
      const { points, min, max } = bounds();
      s.set(Math.max(min, Math.min(max, s.value - e.deltaX)));
      window.clearTimeout(idle);
      idle = window.setTimeout(() => {
        const i = nearest(points, s.value);
        index.current = i;
        s.to(points[i]);
        callbacks.current.onIndex?.(i);
      }, 140);
    };
    viewport.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      ro.disconnect();
      viewport.removeEventListener("wheel", onWheel);
      window.clearTimeout(idle);
      s.stop();
    };
  }, []);

  const onPointerDown = (e: React.PointerEvent) => {
    // One pointer owns the gesture; a second finger must not make it jump.
    if (e.button !== 0 || drag.current) return;
    // Grabbing a moving track stops it where it is, mid-flight.
    spring.current?.set(spring.current.value);
    suppressClick.current = false;
    drag.current = {
      id: e.pointerId,
      from: index.current,
      startX: e.clientX,
      startY: e.clientY,
      origin: spring.current?.value ?? 0,
      dragging: false,
      history: [],
    };
  };

  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d || e.pointerId !== d.id) return;
    if (!d.dragging) {
      const dx = e.clientX - d.startX;
      const dy = e.clientY - d.startY;
      if (Math.abs(dy) > hysteresis && Math.abs(dy) > Math.abs(dx)) {
        drag.current = null; // a vertical scroll, not ours
        return;
      }
      if (Math.abs(dx) < hysteresis) return;
      // Past the hysteresis: commit, and start from here so nothing jumps.
      d.dragging = true;
      d.startX = e.clientX;
      suppressClick.current = true;
      try {
        viewportRef.current?.setPointerCapture(e.pointerId);
      } catch {
        // The pointer already ended; tracking still works without capture.
      }
    }
    const { min, max } = bounds();
    const width = viewportRef.current?.clientWidth || 1;
    const raw = d.origin + (e.clientX - d.startX);
    const x =
      raw > max ? max + rubberband(raw - max, width) : raw < min ? min - rubberband(min - raw, width) : raw;
    spring.current?.set(x);
    d.history.push({ x: e.clientX, t: e.timeStamp });
    if (d.history.length > 8) d.history.shift();
  };

  const onPointerUp = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d || e.pointerId !== d.id) return;
    drag.current = null;
    if (!d.dragging || !spring.current) return;
    const { points, min, max } = bounds();
    // Reduced motion: snap to the nearest point from where the finger left,
    // with no momentum projection (matches POLISH + Apple reduced-motion).
    if (prefersReducedMotion()) {
      goTo(nearest(points, spring.current.value));
      return;
    }
    const velocity = releaseVelocity(d.history, e.timeStamp);
    const resting = Math.max(min, Math.min(max, spring.current.value + project(velocity)));
    let i = nearest(points, resting);
    if (paged) i = Math.max(d.from - 1, Math.min(d.from + 1, i));
    // Bounce only when the gesture carried momentum.
    goTo(i, { velocity, damping: Math.abs(velocity) > 400 ? 0.8 : 1, response: 0.4 });
  };

  // A drag must not also count as a tap on whatever was under the finger.
  const onClickCapture = (e: React.MouseEvent) => {
    if (suppressClick.current) {
      e.preventDefault();
      e.stopPropagation();
      suppressClick.current = false;
    }
  };

  return {
    viewportRef,
    trackRef,
    goTo,
    /** The snap index the track is resting on (or heading to). */
    getIndex: () => index.current,
    bind: { onPointerDown, onPointerMove, onPointerUp, onPointerCancel: onPointerUp, onClickCapture },
  };
}
