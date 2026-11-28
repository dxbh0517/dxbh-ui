"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { Segmented } from "@/registry/dxbh-ui/ui/segmented/segmented";
import { OG_SIZE, renderOgTree } from "@/registry/dxbh-ui/ui/og-image/og-image";

type Variant = "home" | "doc" | "404" | "500";
const variants = [
  { value: "home", label: "Home" },
  { value: "doc", label: "Doc" },
  { value: "404", label: "404" },
  { value: "500", label: "500" },
] as const;

function tree(variant: Variant) {
  switch (variant) {
    case "home":
      return renderOgTree("home", {
        title: "Components, finished.",
        description: "A shadcn registry of interface pieces with the polish already done.",
      });
    case "doc":
      return renderOgTree("doc", {
        title: "Page States",
        description: "Empty, error and loading states that share one shell.",
        section: "docs / page-states",
        meta: "tier 1",
      });
    case "404":
      return renderOgTree("error", {
        status: 404,
        title: "This page is off the sheet.",
        description: "The address may have moved. Start again from the index.",
      });
    case "500":
      return renderOgTree("error", {
        status: 500,
        title: "Something broke on our side.",
        description: "Try again in a moment.",
      });
  }
}

export default function OgImageDemo() {
  const [variant, setVariant] = useState<Variant>("home");
  const frameRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.4);

  // Fit the 1200×630 canvas to the frame's width (0.4 on a typical demo column).
  useLayoutEffect(() => {
    const frame = frameRef.current;
    if (!frame || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(([entry]) => setScale(entry.contentRect.width / OG_SIZE.width));
    ro.observe(frame);
    return () => ro.disconnect();
  }, []);

  return (
    <div className="flex w-full max-w-[482px] flex-col items-center gap-5">
      <Segmented label="Card" options={variants} value={variant} onValueChange={setVariant} />
      <figure className="flex w-full flex-col gap-2">
        <div
          ref={frameRef}
          className="relative w-full overflow-hidden border border-border"
          style={{ aspectRatio: `${OG_SIZE.width} / ${OG_SIZE.height}` }}
        >
          <div
            aria-hidden
            style={{ width: OG_SIZE.width, height: OG_SIZE.height, transform: `scale(${scale})`, transformOrigin: "0 0" }}
          >
            {tree(variant)}
          </div>
        </div>
        <figcaption className="flex justify-between font-mono text-xs text-muted-foreground tabular-nums">
          <span>og:image · {variant}</span>
          <span>
            {OG_SIZE.width} × {OG_SIZE.height} @ {scale.toFixed(2)}
          </span>
        </figcaption>
      </figure>
    </div>
  );
}
