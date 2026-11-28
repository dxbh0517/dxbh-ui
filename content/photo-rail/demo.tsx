"use client";

import { PhotoRail } from "@/registry/dxbh-ui/ui/photo-rail/photo-rail";
import { placeholder } from "./placeholder";

const photos = Array.from({ length: 5 }, (_, i) => ({
  src: placeholder(i),
  alt: `Placeholder landscape ${i + 1}`,
}));

export default function PhotoRailDemo() {
  return (
    <div className="w-full">
      <PhotoRail photos={photos}>
        <span className="absolute bottom-2 left-[12%] z-30 rounded-full border bg-background px-3 py-1.5 text-xs font-medium shadow-sm tabular-nums">
          24 new photos
        </span>
      </PhotoRail>
    </div>
  );
}
