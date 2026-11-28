import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/registry/dxbh-ui/lib/utils";

/**
 * A report surface: one card whose sections stack and split on hairlines
 * instead of nesting more cards. Put a StatStrip, a TrendChart and a
 * DataTable in one Panel and it reads as one document.
 */
export function Panel({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      data-slot="panel"
      className={cn("overflow-hidden rounded-xl border bg-card text-card-foreground", className)}
      {...props}
    />
  );
}

export type PanelSectionProps = HTMLAttributes<HTMLDivElement> & {
  /** No padding, for children that pad themselves (a StatStrip, a full-bleed table). */
  flush?: boolean;
};

/** A band inside a Panel. Every band after the first gets a hairline. */
export function PanelSection({ className, flush = false, ...props }: PanelSectionProps) {
  return (
    <div
      data-slot="panel-section"
      className={cn("border-t first:border-t-0", !flush && "px-5 py-4 sm:px-6 sm:py-5", className)}
      {...props}
    />
  );
}

export type PanelHeadingProps = {
  title: ReactNode;
  /** Quiet trailing context: a date range, "sample data", an action. */
  meta?: ReactNode;
  as?: "p" | "h2" | "h3" | "h4";
  className?: string;
};

/** Title on the left, quiet meta on the right. The heading every chart and table shares. */
export function PanelHeading({ title, meta, as: Tag = "h3", className }: PanelHeadingProps) {
  return (
    <div data-slot="panel-heading" className={cn("flex items-baseline justify-between gap-4", className)}>
      <Tag className="min-w-0 truncate text-sm font-medium text-foreground">{title}</Tag>
      {meta ? <div className="shrink-0 text-xs text-muted-foreground tabular-nums">{meta}</div> : null}
    </div>
  );
}
