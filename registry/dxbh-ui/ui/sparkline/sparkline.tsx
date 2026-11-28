import { useId } from "react";
import { areaPath, chartDomain, seriesToPoints, smoothPath } from "@/registry/dxbh-ui/lib/chart-geometry";
import { cn } from "@/registry/dxbh-ui/lib/utils";

const W = 100;
const H = 32;

export type SparklineTone = "neutral" | "positive" | "negative";

export type SparklineProps = {
  values: number[];
  tone?: SparklineTone;
  /** Faint area under the line. */
  fill?: boolean;
  /** Dot on the latest point. */
  marker?: boolean;
  /**
   * Accessible description, e.g. "Revenue, rising over 30 days". Omit when
   * the figure it illustrates is printed next to it; the line is then hidden
   * from assistive tech.
   */
  ariaLabel?: string;
  className?: string;
};

const TONE: Record<SparklineTone, string> = {
  neutral: "text-foreground",
  positive: "text-positive",
  negative: "text-negative",
};

/**
 * The trend line with nothing around it: no axis, no grid, no interaction.
 * Same geometry as TrendChart, so it reads as a small version of the big
 * chart. Server-renderable, and it never animates: people read it, they
 * don't watch it.
 */
export function Sparkline({ values, tone = "neutral", fill = true, marker = true, ariaLabel, className }: SparklineProps) {
  const gradientId = useId();
  const finite = values.filter(Number.isFinite);
  if (finite.length === 0) return null;

  const points = seriesToPoints(finite, chartDomain([finite]));
  const last = points[points.length - 1];

  return (
    <div
      data-slot="sparkline"
      role={ariaLabel ? "img" : undefined}
      aria-label={ariaLabel}
      aria-hidden={ariaLabel ? undefined : true}
      className={cn("relative h-10 w-full", TONE[tone], className)}
    >
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible">
        {fill ? (
          <>
            <defs>
              <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="currentColor" stopOpacity="0.16" />
                <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path d={areaPath(points, W, H)} fill={`url(#${gradientId})`} />
          </>
        ) : null}
        <path
          d={smoothPath(points, W, H)}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      {marker ? (
        // HTML, so it stays round however the SVG stretches.
        <span
          className="absolute size-[5px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-current"
          style={{ left: `${last.x * 100}%`, top: `${last.y * 100}%` }}
        />
      ) : null}
    </div>
  );
}
