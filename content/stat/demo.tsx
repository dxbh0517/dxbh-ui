"use client";

import { useState } from "react";
import { Stat, StatRow, StatStrip } from "@/registry/dxbh-ui/ui/stat/stat";
import { Meter } from "@/registry/dxbh-ui/ui/meter/meter";

const fmt = new Intl.NumberFormat("en-US");

export default function StatDemo() {
  const [visitors, setVisitors] = useState(18_240);

  return (
    <div className="grid w-full max-w-2xl gap-6">
      <StatStrip
        surface
        columns={4}
        items={[
          { label: "Visitors", value: fmt.format(visitors), delta: { dir: "up", value: "9.2%" } },
          { label: "Signups", value: "1,204", delta: { dir: "down", value: "2.4%" } },
          { label: "Cost per signup", value: "$3.10", delta: { dir: "down", value: "6.0%", tone: "positive" } },
          { label: "Failed payments", value: "7", tone: "negative", hint: "of 1,204" },
        ]}
      />
      <div className="grid gap-6 sm:grid-cols-2">
        <Stat label="Storage" value="62%" hint="of 500 GB">
          <Meter value={62} size="sm" />
        </Stat>
        <div className="grid content-start gap-2">
          <StatRow label="Mobile" value="58%" delta={{ dir: "up", value: "3.0%" }} />
          <StatRow label="Desktop" value="39%" delta={{ dir: "down", value: "2.1%" }} />
          <StatRow label="Tablet" value="3%" />
        </div>
      </div>
      <button
        type="button"
        onClick={() => setVisitors((v) => v + Math.round(40 + Math.random() * 400))}
        className="h-8 justify-self-start rounded-md border px-3 text-sm font-medium transition-transform duration-(--duration-press) ease-out hover:bg-muted active:scale-[0.97]"
      >
        Simulate live update
      </button>
    </div>
  );
}
