"use client";

import { useState } from "react";
import { Segmented } from "@/registry/dxbh-ui/ui/segmented/segmented";

type View = "board" | "list" | "calendar" | "timeline";
const views = [
  { value: "board", label: "Board" },
  { value: "list", label: "List" },
  { value: "calendar", label: "Calendar" },
  { value: "timeline", label: "Timeline", disabled: true },
] as const;

export default function SegmentedDemo() {
  const [view, setView] = useState<View>("board");

  return (
    <div className="flex w-full max-w-md flex-col items-center gap-6">
      <Segmented label="View" options={views} value={view} onValueChange={setView} />
      <Segmented
        label="Range"
        size="sm"
        defaultValue="30d"
        options={[
          { value: "7d", label: "7d" },
          { value: "30d", label: "30d" },
          { value: "90d", label: "90d" },
          { value: "1y", label: "1y" },
        ]}
      />
      <p className="text-xs text-muted-foreground">
        Showing <span className="text-foreground">{view}</span>
      </p>
    </div>
  );
}
