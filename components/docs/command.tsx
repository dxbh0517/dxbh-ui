import { CopyButton } from "@/registry/dxbh-ui/ui/copy-button/copy-button";

/** One shell command with a copy button. */
export function Command({ value }: { value: string }) {
  return (
    <div className="flex items-center gap-2 rounded-lg border bg-muted/40 py-1 pr-1 pl-3 font-mono text-[13px]">
      <span className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap">{value}</span>
      <CopyButton value={value} label="Copy command" />
    </div>
  );
}
