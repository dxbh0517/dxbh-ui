"use client";

import { useState } from "react";
import { ScrollChoreo } from "@/registry/dxbh-ui/ui/scroll-choreo/scroll-choreo";
import { placeholder } from "../photo-rail/placeholder";

export default function ScrollChoreoDemo() {
  // Pass the scroll box as an Element. A string selector is fine in page
  // layouts; the preview needs the element so ScrollTrigger does not have to
  // resolve `#id` against a scoped root.
  const [scroller, setScroller] = useState<HTMLDivElement | null>(null);

  return (
    <div
      ref={setScroller}
      className="h-[28rem] w-full max-w-xl overflow-y-auto rounded-xl border bg-background"
    >
      {scroller ? (
        <ScrollChoreo scroller={scroller} className="space-y-12 px-5 pt-72 pb-32">
          <header className="space-y-3">
            <p data-choreo="rise" className="text-xs font-medium tracking-[0.08em] text-muted-foreground uppercase">
              Chapter one
            </p>
            <h3 data-choreo="rise" className="text-2xl font-semibold tracking-[-0.02em] text-balance">
              A section that unfolds as you read
            </h3>
            <div data-choreo="draw" className="h-px bg-border" />
          </header>
          <figure data-choreo="clip" className="overflow-hidden rounded-xl">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={placeholder(3, 640, 400)} alt="Placeholder landscape" className="aspect-[8/5] w-full object-cover" />
          </figure>
          <div className="grid grid-cols-2 gap-3">
            {["Rises batch and stagger", "Media opens on clip-path", "Parallax scrubs", "Rules draw in"].map((t) => (
              <p key={t} data-choreo="rise" className="rounded-lg border bg-card p-3 text-sm">
                {t}
              </p>
            ))}
          </div>
          <div data-choreo="parallax" data-choreo-amount="10" className="h-48 overflow-hidden rounded-xl">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              data-choreo-target
              src={placeholder(5, 640, 520)}
              alt="Placeholder landscape"
              className="h-[130%] w-full -translate-y-[12%] object-cover"
            />
          </div>
        </ScrollChoreo>
      ) : null}
    </div>
  );
}
