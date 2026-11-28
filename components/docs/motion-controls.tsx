"use client";

import { useEffect, type RefObject } from "react";
import { RotateCcw } from "lucide-react";
import { cn } from "@/registry/dxbh-ui/lib/utils";

export const SLOW_MO_RATE = 0.1;

type Props = {
  target: RefObject<HTMLElement | null>;
  slowMo: boolean;
  onSlowMoChange: (on: boolean) => void;
  reduceMotion: boolean;
  onReduceMotionChange: (on: boolean) => void;
  onReplay: () => void;
};

/**
 * Review tools for a demo: slow motion (every CSS/WAAPI animation inside the
 * preview runs at 0.1×), a reduced-motion switch (sets data-reduce-motion on
 * <html>, which dxbh-ui's useReducedMotion and the docs' motion variants honour),
 * and replay (remounts the demo). JS springs are not slowed.
 */
export function MotionControls({ target, slowMo, onSlowMoChange, reduceMotion, onReduceMotionChange, onReplay }: Props) {
  useEffect(() => {
    const root = target.current;
    if (!slowMo || !root) return;
    let frame = 0;
    const loop = () => {
      for (const animation of root.getAnimations({ subtree: true })) {
        if (animation.playbackRate !== SLOW_MO_RATE) animation.playbackRate = SLOW_MO_RATE;
      }
      frame = requestAnimationFrame(loop);
    };
    loop();
    return () => {
      cancelAnimationFrame(frame);
      for (const animation of root.getAnimations({ subtree: true })) animation.playbackRate = 1;
    };
  }, [slowMo, target]);

  useEffect(() => {
    const html = document.documentElement;
    if (reduceMotion) html.setAttribute("data-reduce-motion", "");
    else html.removeAttribute("data-reduce-motion");
    return () => html.removeAttribute("data-reduce-motion");
  }, [reduceMotion]);

  return (
    <div className="flex items-center gap-1 text-xs">
      <Toggle pressed={slowMo} onChange={onSlowMoChange}>
        Slow-mo
      </Toggle>
      <Toggle pressed={reduceMotion} onChange={onReduceMotionChange}>
        Reduce motion
      </Toggle>
      <button
        type="button"
        onClick={onReplay}
        aria-label="Replay demo"
        className="inline-flex size-7 items-center justify-center rounded-md text-muted-foreground transition-transform duration-(--duration-press) ease-out hover:bg-muted hover:text-foreground active:scale-[0.97]"
      >
        <RotateCcw className="size-3.5" />
      </button>
    </div>
  );
}

function Toggle({ pressed, onChange, children }: { pressed: boolean; onChange: (on: boolean) => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={() => onChange(!pressed)}
      className={cn(
        "h-7 rounded-md px-2 text-muted-foreground transition-transform duration-(--duration-press) ease-out hover:bg-muted hover:text-foreground active:scale-[0.97]",
        pressed && "bg-muted text-foreground",
      )}
    >
      {children}
    </button>
  );
}
