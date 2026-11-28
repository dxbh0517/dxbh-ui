"use client";

import { MasonryLightbox, type MasonryLightboxItem } from "@/registry/dxbh-ui/ui/masonry-lightbox/masonry-lightbox";

// Neutral stock photography from Lorem Picsum (Unsplash licence).
const photos: [id: number, w: number, h: number, alt: string][] = [
  [1015, 1200, 800, "A river winding through a green valley"],
  [1025, 900, 1200, "A small dog wrapped in a blanket"],
  [1043, 1200, 900, "Rocks on a misty shore"],
  [1035, 900, 1350, "A waterfall falling into a gorge"],
  [1039, 1200, 800, "Wet rocks under a waterfall"],
  [1018, 1200, 900, "Mountains under low clouds"],
  [1050, 900, 1200, "A quiet beach seen through trees"],
  [1060, 1200, 800, "Coffee being poured at a counter"],
  [1067, 1200, 900, "A city street at dusk"],
];

const items: MasonryLightboxItem[] = photos.map(([id, w, h, alt]) => ({
  src: `https://picsum.photos/id/${id}/${w}/${h}`,
  thumb: `https://picsum.photos/id/${id}/${Math.round(w / 3)}/${Math.round(h / 3)}`,
  width: w,
  height: h,
  alt,
  caption: alt,
}));

export default function MasonryLightboxDemo() {
  return (
    <div className="w-full max-w-2xl">
      <MasonryLightbox items={items} sizes="(min-width: 640px) 220px, 50vw" />
    </div>
  );
}
