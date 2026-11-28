"use client";

import { useState } from "react";
import { CopyButton } from "@/registry/dxbh-ui/ui/copy-button/copy-button";

export default function CopyButtonDemo() {
  const [count, setCount] = useState(0);
  const command = "npx shadcn@latest add @dxbh-ui/copy-button";

  return (
    <div className="flex w-full max-w-md flex-col items-center gap-6">
      <div className="flex w-full items-center gap-2 rounded-lg border bg-background py-1.5 pr-1.5 pl-3 font-mono text-[13px]">
        <span className="truncate text-foreground">{command}</span>
        <CopyButton value={command} className="ml-auto" onCopy={() => setCount((n) => n + 1)} />
      </div>
      <div className="flex items-center gap-3">
        <CopyButton value="dxbh-ui" showLabel className="border" />
        <span className="text-xs text-muted-foreground tabular-nums">Copied {count}×</span>
      </div>
    </div>
  );
}
