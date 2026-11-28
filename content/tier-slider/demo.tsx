"use client";

import { useState } from "react";
import { TierSlider, type Tier } from "@/registry/dxbh-ui/ui/tier-slider/tier-slider";

const tiers: Tier[] = [
  { value: 5, price: 12, caption: "per month" },
  { value: 10, price: 20, caption: "per month" },
  { value: 25, price: 45, caption: "per month" },
  { value: 50, price: 80, caption: "per month" },
  { value: 100, price: 140, caption: "per month" },
  { value: 250, price: "Custom", caption: "talk to us" },
];

export default function TierSliderDemo() {
  const [seats, setSeats] = useState(25);

  return (
    <div className="w-full max-w-sm">
      <TierSlider
        label="Seats"
        tiers={tiers}
        value={seats}
        onValueChange={setSeats}
        formatValue={(v) => `${v.toLocaleString("en-US")} seats`}
        hint="The price covers every seat up to the selected tier."
      />
    </div>
  );
}
