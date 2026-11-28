"use client";

import { Sparkline } from "@/registry/dxbh-ui/ui/sparkline/sparkline";

const rows = [
  { label: "Requests", value: "48.2k", tone: "neutral" as const, values: [31, 34, 33, 38, 36, 41, 44, 43, 47, 48] },
  { label: "Conversion", value: "3.9%", tone: "positive" as const, values: [3.1, 3.0, 3.3, 3.2, 3.4, 3.6, 3.5, 3.7, 3.8, 3.9] },
  { label: "Error rate", value: "1.4%", tone: "negative" as const, values: [0.6, 0.7, 0.6, 0.8, 0.9, 1.1, 1.0, 1.2, 1.3, 1.4] },
];

export default function SparklineDemo() {
  return (
    <div className="grid w-full max-w-md gap-3">
      {rows.map((row) => (
        <div key={row.label} className="flex items-center gap-4 rounded-lg border bg-card px-4 py-3">
          <div className="w-24 shrink-0">
            <p className="text-xs text-muted-foreground">{row.label}</p>
            <p className="text-lg font-semibold tabular-nums">{row.value}</p>
          </div>
          <Sparkline values={row.values} tone={row.tone} className="h-9" />
        </div>
      ))}
    </div>
  );
}
