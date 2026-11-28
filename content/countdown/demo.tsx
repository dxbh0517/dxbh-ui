"use client";

import { useState } from "react";
import { Countdown } from "@/registry/dxbh-ui/ui/countdown/countdown";

export default function CountdownDemo() {
  const [ends] = useState(() => {
    const now = Date.now();
    return {
      week: now + 9 * 86_400_000,
      day: now + 30 * 3_600_000 + 12 * 60_000,
      soon: now + 4 * 60_000 + 30_000,
      past: now - 3_600_000,
    };
  });

  return (
    <div className="flex flex-col items-start gap-3 text-sm">
      <div className="flex items-center gap-3"><Countdown to={ends.week} /><span className="text-muted-foreground">Submissions close</span></div>
      <div className="flex items-center gap-3"><Countdown to={ends.day} /><span className="text-muted-foreground">Voting ends</span></div>
      <div className="flex items-center gap-3"><Countdown to={ends.soon} precision="second" /><span className="text-muted-foreground">Seconds precision</span></div>
      <div className="flex items-center gap-3"><Countdown to={ends.past} /><span className="text-muted-foreground">Already over</span></div>
    </div>
  );
}
