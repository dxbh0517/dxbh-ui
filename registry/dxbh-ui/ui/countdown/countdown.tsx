"use client";

import { useEffect, useRef, type HTMLAttributes } from "react";
import { Clock } from "lucide-react";
import { cn } from "@/registry/dxbh-ui/lib/utils";
import { useNow } from "@/registry/dxbh-ui/hooks/use-now";
import { formatLocal, formatUtc, toDate, type TimeValue } from "@/registry/dxbh-ui/ui/local-time/local-time";

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

/** "3d left", "1d 4h left", "2h 5m left", "4m left", "12s left" (seconds precision only). */
export function formatRemaining(ms: number, precision: "minute" | "second" = "minute"): string {
  const d = Math.floor(ms / DAY);
  const h = Math.floor((ms % DAY) / HOUR);
  const m = Math.floor((ms % HOUR) / MINUTE);
  const s = Math.floor((ms % MINUTE) / 1000);
  if (d >= 2) return `${d}d left`;
  if (d === 1) return `1d ${h}h left`;
  if (h >= 1) return `${h}h ${m}m left`;
  if (precision === "second") return m >= 1 ? `${m}m ${s}s left` : `${Math.max(s, 1)}s left`;
  // Round up so the last minute reads "1m left", never "0m left".
  return `${Math.max(Math.ceil(ms / MINUTE), 1)}m left`;
}

export type CountdownProps = Omit<HTMLAttributes<HTMLTimeElement>, "children"> & {
  /** When it ends: a Date, an ISO string or epoch ms. */
  to: TimeValue;
  /** Tick every minute (default) or every second. */
  precision?: "minute" | "second";
  /** Below this many ms left the chip turns urgent. Default 48 hours. */
  urgentWithin?: number;
  /** Shown once the time has passed. */
  endedLabel?: string;
  /** Replace the remaining-time text. */
  format?: (msLeft: number) => string;
  /** Called once when the countdown reaches zero while mounted. */
  onEnd?: () => void;
  /** Hide the clock icon. */
  hideIcon?: boolean;
};

/**
 * A deadline chip. The server renders the end date in UTC inside a
 * `<time dateTime>`; after hydration it reads "9d left" from a shared clock
 * and changes text without animating each tick.
 */
export function Countdown({
  to,
  precision = "minute",
  urgentWithin = 48 * HOUR,
  endedLabel = "Ended",
  format,
  onEnd,
  hideIcon = false,
  className,
  title,
  ...props
}: CountdownProps) {
  const end = toDate(to);
  const now = useNow(precision === "second" ? 1000 : MINUTE);
  const left = now === null ? null : end.getTime() - now;
  const ended = left !== null && left <= 0;
  const urgent = left !== null && !ended && left < urgentWithin;
  const utc = formatUtc(end);

  // Fire onEnd only for a countdown that was running when it reached zero.
  const wasRunning = useRef(false);
  const onEndRef = useRef(onEnd);
  useEffect(() => {
    onEndRef.current = onEnd;
  });
  useEffect(() => {
    if (left === null) return;
    if (!ended) wasRunning.current = true;
    else if (wasRunning.current) {
      wasRunning.current = false;
      onEndRef.current?.();
    }
  }, [left, ended]);

  const text = left === null ? `Ends ${utc}` : ended ? endedLabel : (format ?? ((ms) => formatRemaining(ms, precision)))(left);

  return (
    <time
      dateTime={end.toISOString()}
      title={title ?? (now === null ? utc : `${formatLocal(end, "datetime", undefined, { dateStyle: "medium", timeStyle: "short" })} (${utc})`)}
      data-state={left === null ? "pending" : ended ? "ended" : urgent ? "urgent" : "running"}
      className={cn(
        "inline-flex h-6 items-center gap-1.5 rounded-full border px-2.5 text-xs leading-none font-medium whitespace-nowrap tabular-nums",
        ended ? "text-muted-foreground" : urgent ? "border-negative/30 text-negative" : "text-foreground",
        className,
      )}
      {...props}
    >
      {hideIcon ? null : <Clock aria-hidden="true" className="size-3.5 shrink-0" />}
      {text}
      {left === null || ended ? null : <span className="sr-only">{`, ends ${utc}`}</span>}
    </time>
  );
}
