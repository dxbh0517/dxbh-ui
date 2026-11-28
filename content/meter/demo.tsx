"use client";

import { useState } from "react";
import { Meter } from "@/registry/dxbh-ui/ui/meter/meter";

export default function MeterDemo() {
  const [spent, setSpent] = useState(42);
  return (
    <div className="grid w-full max-w-sm gap-6">
      <div className="grid gap-2">
        <div className="flex items-baseline justify-between text-sm">
          <span className="text-muted-foreground">Monthly budget</span>
          <span className="font-medium tabular-nums">{spent}%</span>
        </div>
        {/* The tick marks where spend should be by today. */}
        <Meter value={spent} marker={60} size="md" tone={spent > 60 ? "negative" : "neutral"} label="Monthly budget spent" />
        <div className="flex gap-2">
          {[-10, 10].map((step) => (
            <button
              key={step}
              type="button"
              onClick={() => setSpent((v) => Math.min(100, Math.max(0, v + step)))}
              className="h-8 rounded-md border px-3 text-sm font-medium transition-transform duration-(--duration-press) ease-out hover:bg-muted active:scale-[0.97]"
            >
              {step > 0 ? `+${step}` : step}
            </button>
          ))}
        </div>
      </div>
      <div className="grid gap-2 text-sm">
        {[
          ["Search", 64],
          ["Direct", 22],
          ["Referral", 14],
        ].map(([name, share]) => (
          <div key={name} className="flex items-center gap-3">
            <Meter value={share as number} size="xs" />
            <span className="text-muted-foreground">{name}</span>
            <span className="ml-auto tabular-nums">{share}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}
