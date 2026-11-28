"use client";

import { useEffect, useRef, useState, type ButtonHTMLAttributes, type MouseEvent } from "react";
import { Check, Copy } from "lucide-react";
import { cn } from "@/registry/dxbh-ui/lib/utils";

export type CopyButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "value" | "onCopy" | "children"> & {
  /** Text to copy, or a function that returns it at click time. */
  value: string | (() => string | Promise<string>);
  /** Called after the text reached the clipboard. Hook analytics here. */
  onCopy?: (value: string) => void;
  /** Called when the clipboard refused the write. */
  onCopyError?: (error: unknown) => void;
  /** How long the check mark stays, in ms. */
  timeout?: number;
  /** Accessible name, and the visible text when `showLabel` is set. */
  label?: string;
  /** Announced (and shown with `showLabel`) after a successful copy. */
  copiedLabel?: string;
  /** Show the label next to the icon instead of an icon-only button. */
  showLabel?: boolean;
};

/** Write text to the clipboard, falling back to execCommand outside secure contexts. */
export async function writeClipboard(text: string): Promise<void> {
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }
  const area = document.createElement("textarea");
  area.value = text;
  area.setAttribute("readonly", "");
  area.style.position = "fixed";
  area.style.opacity = "0";
  document.body.appendChild(area);
  area.select();
  try {
    if (!document.execCommand("copy")) throw new Error("Copy command was rejected");
  } finally {
    area.remove();
  }
}

// Both states stay mounted and cross-fade with a touch of blur so the eye
// reads one icon morphing, not two swapping. Scale starts at 0.95, never 0.
const swap =
  "col-start-1 row-start-1 transition-[opacity,filter,transform] duration-(--duration-popover,180ms) ease-out motion-reduce:scale-100 motion-reduce:blur-none";
const shown = "scale-100 opacity-100 blur-none";
const hidden = "scale-95 opacity-0 blur-[2px]";

export function CopyButton({
  value,
  onCopy,
  onCopyError,
  timeout = 1600,
  label = "Copy",
  copiedLabel = "Copied",
  showLabel = false,
  className,
  onClick,
  type = "button",
  ...props
}: CopyButtonProps) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  const handleClick = async (event: MouseEvent<HTMLButtonElement>) => {
    onClick?.(event);
    if (event.defaultPrevented) return;
    try {
      const text = typeof value === "function" ? await value() : value;
      await writeClipboard(text);
      setCopied(true);
      // Copying again restarts the timer rather than stacking a second one.
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), timeout);
      onCopy?.(text);
    } catch (error) {
      setCopied(false);
      onCopyError?.(error);
    }
  };

  return (
    <>
      <button
        type={type}
        // The name stays put while the visuals change; the status region below
        // announces the result instead.
        aria-label={label}
        data-copied={copied || undefined}
        onClick={handleClick}
        className={cn(
          "inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-md text-sm font-medium text-muted-foreground outline-none select-none",
          "transition-transform duration-(--duration-press,120ms) ease-out active:scale-[0.97]",
          "hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50",
          "disabled:pointer-events-none disabled:opacity-50",
          showLabel ? "h-8 px-2.5" : "size-8",
          className,
        )}
        {...props}
      >
        <span aria-hidden="true" className="grid size-4 place-items-center [&>svg]:size-4">
          <Copy className={cn(swap, copied ? hidden : shown)} />
          <Check className={cn(swap, copied ? shown : hidden)} />
        </span>
        {showLabel ? (
          // Both labels share one grid cell so the button never changes width.
          <span aria-hidden="true" className="grid">
            <span className={cn(swap, copied ? hidden : shown)}>
              {label}
            </span>
            <span className={cn(swap, copied ? shown : hidden)}>
              {copiedLabel}
            </span>
          </span>
        ) : null}
      </button>
      <span role="status" aria-live="polite" className="sr-only">
        {copied ? copiedLabel : ""}
      </span>
    </>
  );
}
