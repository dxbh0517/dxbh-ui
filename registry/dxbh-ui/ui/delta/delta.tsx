import { ArrowRight, ArrowUpRight } from "lucide-react";
import { cn } from "@/registry/dxbh-ui/lib/utils";

export type DeltaDir = "up" | "down" | "flat";
export type DeltaTone = "positive" | "negative" | "neutral";

export type DeltaProps = {
  dir: DeltaDir;
  /** The magnitude, already formatted ("8.4%"). The arrow carries the sign. */
  value?: string;
  /** Sentiment. Defaults to following `dir`: up is positive, down negative, flat neutral. */
  tone?: DeltaTone;
  /** Quiet trailing context, e.g. "vs last week". */
  caption?: string;
  /** Spoken direction words, for localisation. */
  labels?: Partial<Record<DeltaDir, string>>;
  className?: string;
};

const TONE: Record<DeltaTone, string> = {
  positive: "text-positive",
  negative: "text-negative",
  neutral: "text-muted-foreground",
};

const SPOKEN: Record<DeltaDir, string> = { up: "Up", down: "Down", flat: "No change" };

/**
 * A signed change next to a figure.
 *
 * Direction and sentiment are separate: a falling cost points down but is
 * good news, so pass `tone="positive"`. The arrow is the glyph that keeps the
 * meaning when colour can't be seen, and the direction is spoken to screen
 * readers, because "8.4%" sounds the same whether it rose or fell.
 */
export function Delta({ dir, value, tone, caption, labels, className }: DeltaProps) {
  const resolved: DeltaTone = tone ?? (dir === "up" ? "positive" : dir === "down" ? "negative" : "neutral");
  const Icon = dir === "flat" ? ArrowRight : ArrowUpRight;

  return (
    <span
      data-slot="delta"
      data-dir={dir}
      className={cn("inline-flex items-center gap-1 text-xs font-medium tabular-nums", TONE[resolved], className)}
    >
      <Icon aria-hidden="true" strokeWidth={2} className={cn("size-3.5 shrink-0", dir === "down" && "rotate-90")} />
      <span className="sr-only">{labels?.[dir] ?? SPOKEN[dir]}</span>
      {value}
      {caption ? <span className="ml-0.5 font-normal text-muted-foreground">{caption}</span> : null}
    </span>
  );
}
