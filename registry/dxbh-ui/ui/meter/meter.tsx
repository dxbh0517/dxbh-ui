import { clampPercent } from "@/registry/dxbh-ui/lib/chart-geometry";
import { cn } from "@/registry/dxbh-ui/lib/utils";

export type MeterTone = "neutral" | "positive" | "negative";

export type MeterProps = {
  /** 0–100. Clamped. */
  value: number;
  /** An expected position, 0–100, drawn as a tick ("where spend should be today"). */
  marker?: number;
  tone?: MeterTone;
  size?: "xs" | "sm" | "md";
  /** Accessible name. Omit only when the figure is printed right beside it. */
  label?: string;
  /** Spoken value, e.g. "$4,200 of $6,000". Defaults to the percentage. */
  valueText?: string;
  className?: string;
};

const TONE: Record<MeterTone, string> = {
  neutral: "bg-foreground",
  positive: "bg-positive",
  negative: "bg-negative",
};

const SIZE = { xs: "h-1 w-8", sm: "h-1 w-full", md: "h-1.5 w-full" } as const;

/**
 * A share of a whole as a hairline bar. `xs` is the inline 32px bar beside a
 * row label; `sm`/`md` span their container.
 *
 * The fill is a full-width bar scaled from its left edge, never a width: when
 * the value updates, only `transform` moves, on the compositor. First paint
 * doesn't animate (there is nothing to transition from).
 */
export function Meter({ value, marker, tone = "neutral", size = "sm", label, valueText, className }: MeterProps) {
  const pct = clampPercent(value);
  const tick = marker === undefined ? null : clampPercent(marker);

  return (
    <span
      data-slot="meter"
      role={label ? "meter" : undefined}
      aria-label={label}
      aria-valuenow={label ? Math.round(pct) : undefined}
      aria-valuemin={label ? 0 : undefined}
      aria-valuemax={label ? 100 : undefined}
      aria-valuetext={label ? (valueText ?? `${Math.round(pct)}%`) : undefined}
      aria-hidden={label ? undefined : true}
      className={cn("relative block shrink-0", SIZE[size], className)}
    >
      <span className="absolute inset-0 overflow-hidden rounded-full bg-muted">
        <span
          data-slot="meter-fill"
          className={cn(
            "block h-full w-full origin-left",
            "transition-transform duration-(--duration-modal,240ms) ease-out motion-reduce:transition-none",
            TONE[tone],
          )}
          style={{ transform: `scaleX(${pct / 100})` }}
        />
      </span>
      {tick !== null ? (
        <span
          data-slot="meter-marker"
          className="absolute -inset-y-1 w-px -translate-x-1/2 bg-foreground"
          style={{ left: `${tick}%` }}
        />
      ) : null}
    </span>
  );
}
