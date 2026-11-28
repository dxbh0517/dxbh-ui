"use client";

import { useRef, useState, type ComponentType } from "react";
import { MotionControls } from "./motion-controls";

export function Preview({ Demo, title }: { Demo: ComponentType; title: string }) {
  const stage = useRef<HTMLDivElement>(null);
  const [run, setRun] = useState(0);
  const [slowMo, setSlowMo] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);

  return (
    <section aria-label={`${title} preview`} className="overflow-hidden rounded-xl border">
      <div className="flex items-center justify-between border-b px-3 py-1.5">
        <span className="text-xs text-muted-foreground">Preview</span>
        <MotionControls
          target={stage}
          slowMo={slowMo}
          onSlowMoChange={setSlowMo}
          reduceMotion={reduceMotion}
          onReduceMotionChange={setReduceMotion}
          onReplay={() => setRun((n) => n + 1)}
        />
      </div>
      <div
        ref={stage}
        data-preview
        className="flex min-h-72 items-center justify-center bg-[radial-gradient(var(--border)_1px,transparent_1px)] [background-size:16px_16px] p-6 sm:p-10"
      >
        <Demo key={run} />
      </div>
    </section>
  );
}
