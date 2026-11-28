"use client";

import { SnapRail } from "@/registry/dxbh-ui/ui/snap-rail/snap-rail";

const cards = [
  { title: "Field notes", kind: "Collection", count: 24, hue: 25 },
  { title: "Quiet rooms", kind: "Playlist", count: 12, hue: 200 },
  { title: "Late trains", kind: "Album", count: 9, hue: 280 },
  { title: "Small tools", kind: "Collection", count: 31, hue: 145 },
  { title: "Long walks", kind: "Route", count: 7, hue: 60 },
  { title: "Paper maps", kind: "Collection", count: 18, hue: 340 },
  { title: "Slow mornings", kind: "Playlist", count: 15, hue: 175 },
  { title: "Open studio", kind: "Event", count: 3, hue: 240 },
];

export default function SnapRailDemo() {
  return (
    <div className="w-full max-w-2xl">
      <SnapRail label="Featured">
        {cards.map((c) => (
          <a
            key={c.title}
            href="#"
            onClick={(e) => e.preventDefault()}
            className="flex h-44 w-40 flex-col justify-between rounded-xl border bg-card p-4 text-card-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring/50 sm:w-48"
          >
            <span
              aria-hidden="true"
              className="size-10 rounded-lg"
              style={{ background: `oklch(0.75 0.08 ${c.hue})` }}
            />
            <span>
              <span className="block text-xs text-muted-foreground">{c.kind}</span>
              <span className="mt-0.5 block font-medium">{c.title}</span>
              <span className="mt-1 block text-xs text-muted-foreground tabular-nums">{c.count} items</span>
            </span>
          </a>
        ))}
      </SnapRail>
    </div>
  );
}
