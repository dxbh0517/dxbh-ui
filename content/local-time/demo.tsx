"use client";

import { useState } from "react";
import { LocalTime, RelativeTime } from "@/registry/dxbh-ui/ui/local-time/local-time";

export default function LocalTimeDemo() {
  // Fixed per mount so the demo shows a stable event a few hours out.
  const [event] = useState(() => Math.ceil(Date.now() / 3_600_000) * 3_600_000 + 3 * 3_600_000);
  const [posted] = useState(() => Date.now() - 42 * 60_000);

  return (
    <dl className="grid w-full max-w-xs grid-cols-[auto_1fr] gap-x-6 gap-y-3 text-sm">
      <dt className="text-muted-foreground">Starts</dt>
      <dd><LocalTime value={event} format="time" /></dd>
      <dt className="text-muted-foreground">Date</dt>
      <dd><LocalTime value={event} format="date" /></dd>
      <dt className="text-muted-foreground">Full</dt>
      <dd><LocalTime value={event} /></dd>
      <dt className="text-muted-foreground">Posted</dt>
      <dd><RelativeTime value={posted} /></dd>
    </dl>
  );
}
