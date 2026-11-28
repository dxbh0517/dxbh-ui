/**
 * One formatter for every figure the data components print, so a number reads
 * the same in a stat, a chart readout and a table cell.
 */
export type ValueFormat = "number" | "integer" | "compact" | "currency" | "percent" | "multiplier";

export type FormatOptions = {
  /** BCP 47 locale. Defaults to "en-US" so server and client agree. */
  locale?: string;
  /** ISO 4217 code for the "currency" format. Defaults to "USD". */
  currency?: string;
};

const cache = new Map<string, Intl.NumberFormat>();

function formatter(locale: string, key: string, options: Intl.NumberFormatOptions) {
  const id = `${locale}|${key}`;
  let f = cache.get(id);
  if (!f) {
    f = new Intl.NumberFormat(locale, options);
    cache.set(id, f);
  }
  return f;
}

/** Placeholder for a value that can't be shown honestly (NaN, Infinity). */
export const EMPTY_VALUE = "–";

export function formatValue(
  value: number,
  format: ValueFormat = "number",
  { locale = "en-US", currency = "USD" }: FormatOptions = {},
): string {
  if (!Number.isFinite(value)) return EMPTY_VALUE;
  switch (format) {
    case "integer":
      return formatter(locale, "integer", { maximumFractionDigits: 0 }).format(value);
    case "compact":
      return formatter(locale, "compact", { notation: "compact", maximumFractionDigits: 1 }).format(value);
    case "currency":
      return formatter(locale, `currency:${currency}`, {
        style: "currency",
        currency,
        maximumFractionDigits: 0,
      }).format(value);
    case "percent":
      return formatter(locale, "percent", { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(value) + "%";
    case "multiplier":
      return formatter(locale, "multiplier", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value) + "×";
    default:
      return formatter(locale, "number", { maximumFractionDigits: 2 }).format(value);
  }
}

/**
 * Percentage change between two periods, or null when there is no honest
 * answer (nothing to compare against).
 */
export function percentChange(current: number, previous: number): number | null {
  if (!Number.isFinite(current) || !Number.isFinite(previous) || previous === 0) return null;
  return ((current - previous) / Math.abs(previous)) * 100;
}

/** "12.4%" magnitude for a Delta; the arrow carries the sign. */
export function formatChange(change: number, digits = 1): string {
  if (!Number.isFinite(change)) return EMPTY_VALUE;
  return `${Math.abs(change).toFixed(digits)}%`;
}

/** Which way a change points. Zero (or no change) is "flat". */
export function changeDirection(change: number | null | undefined): "up" | "down" | "flat" {
  if (change === null || change === undefined || !Number.isFinite(change) || change === 0) return "flat";
  return change > 0 ? "up" : "down";
}
