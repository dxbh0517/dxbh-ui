import { CopyButton } from "@/registry/dxbh-ui/ui/copy-button/copy-button";

/** One shell command with a copy button — Cobalt cut chip + key. */
export function Command({ value }: { value: string }) {
  return (
    <div className="cut flex items-center gap-2 bg-[var(--color-paper-2)] py-1 pr-1 pl-3 font-mono text-[13px] shadow-[var(--shadow-card)]">
      <span className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap text-[var(--color-ink)]">{value}</span>
      <CopyButton value={value} label="Copy command" />
    </div>
  );
}
