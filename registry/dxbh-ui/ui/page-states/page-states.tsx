"use client";

import { useEffect, useRef, type HTMLAttributes, type ReactNode } from "react";
import { RefreshCw } from "lucide-react";
import { cn } from "@/registry/dxbh-ui/lib/utils";
import { useReducedMotion } from "@/registry/dxbh-ui/hooks/use-reduced-motion";

// One shell for empty and error states. It fades in through @starting-style,
// so a state that replaces content arrives without a jump; opacity only, so
// reduced motion keeps it.
const shell =
  "flex flex-col items-center gap-3 rounded-xl bg-muted/40 px-6 py-16 text-center ring-1 ring-foreground/5 transition-opacity duration-(--duration-modal,240ms) ease-out starting:opacity-0";

function Mark({ children }: { children: ReactNode }) {
  return (
    <span
      aria-hidden="true"
      className="flex size-11 items-center justify-center rounded-full bg-background text-muted-foreground ring-1 ring-foreground/5 [&_svg:not([class*='size-'])]:size-5"
    >
      {children}
    </span>
  );
}

export type EmptyStateProps = Omit<HTMLAttributes<HTMLDivElement>, "title"> & {
  title: ReactNode;
  description?: ReactNode;
  /** Decorative icon above the title. */
  icon?: ReactNode;
  /** One call to action: your own button or link. */
  action?: ReactNode;
  /** Less padding, for a section inside a page. */
  compact?: boolean;
};

/** Icon, title, one line, one action: the single empty-state pattern. */
export function EmptyState({ title, description, icon, action, compact, className, ...props }: EmptyStateProps) {
  return (
    <div className={cn(shell, compact && "py-10", className)} {...props}>
      {icon ? <Mark>{icon}</Mark> : null}
      <p className="text-lg font-semibold text-balance">{title}</p>
      {description ? <p className="max-w-md text-sm text-pretty text-muted-foreground">{description}</p> : null}
      {action ? <div className="mt-1">{action}</div> : null}
    </div>
  );
}

/** What `renderAction` receives: spread it onto your own button. */
export type RetryActionProps = {
  type: "button";
  onClick: () => void;
  disabled: boolean;
  "aria-busy": boolean;
  children: ReactNode;
};

export type ErrorStateProps = Omit<HTMLAttributes<HTMLDivElement>, "title"> & {
  title?: ReactNode;
  message?: ReactNode;
  icon?: ReactNode;
  /** Shows a retry action when set. */
  onRetry?: () => void;
  /** Disables the action and spins its icon while a retry runs. */
  retrying?: boolean;
  retryLabel?: string;
  /** Render the retry action with your own button component. */
  renderAction?: (props: RetryActionProps) => ReactNode;
  compact?: boolean;
};

/**
 * Something failed to load. Announced politely when it appears, with an
 * optional retry that you can render with your own button.
 */
export function ErrorState({
  title = "Something went wrong",
  message,
  icon,
  onRetry,
  retrying = false,
  retryLabel = "Try again",
  renderAction,
  compact,
  className,
  ...props
}: ErrorStateProps) {
  const action: RetryActionProps | null = onRetry
    ? {
        type: "button",
        onClick: onRetry,
        disabled: retrying,
        "aria-busy": retrying,
        children: (
          <>
            <RefreshCw
              aria-hidden="true"
              className={cn("size-4", retrying && "animate-spin motion-reduce:animate-none")}
            />
            {retryLabel}
          </>
        ),
      }
    : null;

  return (
    <div role="status" aria-live="polite" className={cn(shell, compact && "py-10", className)} {...props}>
      {icon ? <Mark>{icon}</Mark> : null}
      <p className="text-lg font-semibold text-balance">{title}</p>
      {message ? <p className="max-w-md text-sm text-pretty text-muted-foreground">{message}</p> : null}
      {action ? (
        <div className="mt-1">
          {renderAction ? (
            renderAction(action)
          ) : (
            <button
              {...action}
              className={cn(
                "inline-flex h-10 cursor-pointer items-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground outline-none select-none",
                "transition-transform duration-(--duration-press,120ms) ease-out active:scale-[0.97]",
                "focus-visible:ring-2 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-60",
              )}
            />
          )}
        </div>
      ) : null}
    </div>
  );
}

export type SkeletonProps = HTMLAttributes<HTMLDivElement>;

/**
 * A placeholder block with a linear shimmer. The highlight moves by
 * transform only, and stops (leaving the flat block) under reduced motion.
 */
export function Skeleton({ className, ...props }: SkeletonProps) {
  const sheen = useRef<HTMLSpanElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const el = sheen.current;
    if (!el || reduced || typeof el.animate !== "function") return;
    const animation = el.animate(
      [{ transform: "translateX(-100%)" }, { transform: "translateX(100%)" }],
      { duration: 1600, iterations: Infinity, easing: "linear" },
    );
    return () => animation.cancel();
  }, [reduced]);

  return (
    <div
      aria-hidden="true"
      data-slot="skeleton"
      className={cn("relative isolate overflow-hidden rounded-md bg-muted", className)}
      {...props}
    >
      <span
        ref={sheen}
        className={cn(
          "absolute inset-0 -translate-x-full bg-linear-to-r from-transparent via-foreground/5 to-transparent",
          reduced && "hidden",
        )}
      />
    </div>
  );
}

export type LoadingStateProps = HTMLAttributes<HTMLDivElement> & {
  /** Announced to screen readers while the skeleton shows. */
  label?: string;
  /** How many placeholder rows. */
  rows?: number;
  /** Your own skeleton layout instead of the rows. */
  children?: ReactNode;
};

/** A labelled loading region: rows of skeletons, or your own layout. */
export function LoadingState({ label = "Loading", rows = 3, children, className, ...props }: LoadingStateProps) {
  return (
    <div role="status" aria-live="polite" aria-busy="true" className={cn("flex flex-col gap-3", className)} {...props}>
      <span className="sr-only">{label}</span>
      {children ??
        Array.from({ length: rows }, (_, i) => (
          <div key={i} className="flex items-center gap-3">
            <Skeleton className="size-10 shrink-0 rounded-full" />
            <div className="flex flex-1 flex-col gap-2">
              <Skeleton className="h-3.5" style={{ width: `${70 - ((i * 17) % 30)}%` }} />
              <Skeleton className="h-3 w-2/5" />
            </div>
          </div>
        ))}
    </div>
  );
}
