import { CopyButton } from "@/registry/dxbh-ui/ui/copy-button/copy-button";

/** One shell command with a copy button — Cobalt cut chip + key. */
export function Command({ value }: { value: string }) {
  // Wrap only between words on narrow screens, never inside the package name.
  const cut = value.lastIndexOf(" ");
  const head = cut === -1 ? "" : value.slice(0, cut);
  const tail = cut === -1 ? value : value.slice(cut + 1);
  return (
    <div className="cut flex items-center gap-2 bg-[var(--color-paper-2)] py-1 pr-1 pl-3 font-mono text-[13px] shadow-[var(--shadow-card)]">
      <span className="min-w-0 flex-1 py-1.5 text-[var(--color-ink)] [overflow-wrap:anywhere] sm:overflow-x-auto sm:py-0 sm:whitespace-nowrap">
        {head}
        {head && " "}
        <span className="whitespace-nowrap">{tail}</span>
      </span>
      <CopyButton value={value} label="Copy command" />
    </div>
  );
}
