"use client";

import { ParallaxGallery } from "@/registry/dxbh-ui/ui/parallax-gallery/parallax-gallery";
import { placeholder } from "../photo-rail/placeholder";

const photos = Array.from({ length: 9 }, (_, i) => ({
  src: placeholder(i + 1),
  alt: `Placeholder landscape ${i + 1}`,
  caption: `Frame ${String(i + 1).padStart(2, "0")}`,
}));

export default function ParallaxGalleryDemo() {
  return (
    // Its own scroll box so the view timeline has something to track inside
    // the preview. On a page, the document scroller does this job.
    <div className="h-[28rem] w-full max-w-2xl overflow-y-auto rounded-xl border bg-background">
      <div className="flex h-56 items-end justify-center pb-4 text-sm text-muted-foreground">Scroll down</div>
      <ParallaxGallery photos={photos} className="px-3 sm:px-5" />
      <div className="h-56" />
    </div>
  );
}
