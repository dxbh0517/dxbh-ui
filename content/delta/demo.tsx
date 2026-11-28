"use client";

import { Delta } from "@/registry/dxbh-ui/ui/delta/delta";

export default function DeltaDemo() {
  return (
    <div className="grid w-full max-w-sm gap-3 text-sm">
      <div className="flex items-center justify-between gap-4">
        <span className="text-muted-foreground">Revenue</span>
        <Delta dir="up" value="12.4%" caption="vs last month" />
      </div>
      <div className="flex items-center justify-between gap-4">
        <span className="text-muted-foreground">Signups</span>
        <Delta dir="down" value="3.1%" caption="vs last month" />
      </div>
      <div className="flex items-center justify-between gap-4">
        <span className="text-muted-foreground">Cost per lead</span>
        {/* Falling cost is good news: direction and sentiment are separate. */}
        <Delta dir="down" value="8.0%" tone="positive" caption="vs last month" />
      </div>
      <div className="flex items-center justify-between gap-4">
        <span className="text-muted-foreground">Open tickets</span>
        <Delta dir="flat" value="0.0%" caption="vs last month" />
      </div>
    </div>
  );
}
