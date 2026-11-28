"use client";

import {
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
  type HTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { cn } from "@/registry/dxbh-ui/lib/utils";
import { useReducedMotion } from "@/registry/dxbh-ui/hooks/use-reduced-motion";

export type SegmentedOption<T extends string> = {
  value: T;
  label: ReactNode;
  disabled?: boolean;
};

export type SegmentedProps<T extends string> = Omit<
  HTMLAttributes<HTMLDivElement>,
  "onChange" | "defaultValue" | "role" | "aria-label"
> & {
  options: readonly SegmentedOption<T>[];
  /** Selected value. Pass with `onValueChange` to control the component. */
  value?: T;
  /** Initial value when uncontrolled. Defaults to the first enabled option. */
  defaultValue?: T;
  onValueChange?: (value: T) => void;
  /** Accessible name for the group. */
  label: string;
  size?: "sm" | "default";
  /** Submits the value with a form under this name. */
  name?: string;
  disabled?: boolean;
};

const isBrowser = typeof window !== "undefined";
// Layout effects warn on the server; measuring only matters in the browser.
const useIsoLayoutEffect = isBrowser ? useLayoutEffect : () => {};

type Thumb = { x: number; w: number; base: number };

/**
 * Single-choice segmented control. One option is always selected; a thumb
 * slides under the active segment. Arrow keys move the selection.
 */
export function Segmented<T extends string>({
  options,
  value: valueProp,
  defaultValue,
  onValueChange,
  label,
  size = "default",
  name,
  disabled = false,
  className,
  ...props
}: SegmentedProps<T>) {
  const firstEnabled = options.find((o) => !o.disabled)?.value;
  const [inner, setInner] = useState<T | undefined>(defaultValue ?? firstEnabled);
  const value = valueProp !== undefined ? valueProp : inner;

  const listRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef(new Map<T, HTMLButtonElement>());
  const [thumb, setThumb] = useState<Thumb | null>(null);
  // Keyboard changes repeat quickly; the thumb jumps instead of sliding.
  const [instant, setInstant] = useState(true);
  const reduced = useReducedMotion();

  const select = (next: T) => {
    if (next === value) return;
    if (valueProp === undefined) setInner(next);
    onValueChange?.(next);
  };

  const measure = useCallback(() => {
    const list = listRef.current;
    const el = value !== undefined ? itemRefs.current.get(value) : undefined;
    // Not laid out yet (hidden, or no layout engine): keep the fallback styling.
    if (!list || !el || el.offsetWidth === 0) return setThumb(null);
    const count = options.length || 1;
    // Equal segments scale by exactly 1, so the rounded corners never stretch.
    const base = (list.scrollWidth - paddingX(list)) / count;
    setThumb({ x: el.offsetLeft, w: el.offsetWidth, base: base > 0 ? base : el.offsetWidth });
  }, [value, options.length]);

  useIsoLayoutEffect(() => {
    measure();
  }, [measure]);

  useIsoLayoutEffect(() => {
    const list = listRef.current;
    if (!list || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => {
      // A resize is not something the user did; don't animate it.
      setInstant(true);
      measure();
    });
    observer.observe(list);
    return () => observer.disconnect();
  }, [measure]);

  const enabled = options.filter((o) => !o.disabled && !disabled);
  const tabStop = enabled.some((o) => o.value === value) ? value : enabled[0]?.value;

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (enabled.length === 0) return;
    const index = enabled.findIndex((o) => o.value === value);
    const last = enabled.length - 1;
    let next: number;
    switch (event.key) {
      case "ArrowRight":
      case "ArrowDown":
        next = index < 0 || index === last ? 0 : index + 1;
        break;
      case "ArrowLeft":
      case "ArrowUp":
        next = index <= 0 ? last : index - 1;
        break;
      case "Home":
        next = 0;
        break;
      case "End":
        next = last;
        break;
      default:
        return;
    }
    event.preventDefault();
    const option = enabled[next];
    setInstant(true);
    select(option.value);
    itemRefs.current.get(option.value)?.focus();
  };

  const scale = thumb ? thumb.w / thumb.base : 1;

  return (
    <div
      ref={listRef}
      role="radiogroup"
      aria-label={label}
      aria-disabled={disabled || undefined}
      onKeyDown={onKeyDown}
      onPointerDown={() => setInstant(false)}
      className={cn(
        "relative isolate inline-flex max-w-full overflow-x-auto rounded-xl bg-muted/60 p-1 ring-1 ring-foreground/5",
        "[scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
        className,
      )}
      {...props}
    >
      <span
        aria-hidden="true"
        data-segmented-thumb=""
        className={cn(
          "pointer-events-none absolute top-1 bottom-1 left-0 -z-10 origin-left rounded-lg bg-background shadow-sm ring-1 ring-foreground/5",
          "transition-transform duration-200 ease-(--ease-out,cubic-bezier(0.23,1,0.32,1))",
          (instant || reduced) && "transition-none",
          !thumb && "opacity-0",
        )}
        style={
          thumb
            ? {
                width: thumb.base,
                transform: `translateX(${thumb.x}px) scaleX(${scale})`,
              }
            : undefined
        }
      />
      {options.map((o) => {
        const checked = o.value === value;
        const off = disabled || o.disabled;
        return (
          <button
            key={o.value}
            ref={(el) => {
              if (el) itemRefs.current.set(o.value, el);
              else itemRefs.current.delete(o.value);
            }}
            type="button"
            role="radio"
            aria-checked={checked}
            disabled={off}
            tabIndex={o.value === tabStop ? 0 : -1}
            data-state={checked ? "on" : "off"}
            onClick={() => {
              setInstant(false);
              select(o.value);
            }}
            className={cn(
              "inline-flex min-w-fit flex-1 shrink-0 cursor-pointer items-center justify-center rounded-lg px-3 font-medium whitespace-nowrap tabular-nums outline-none select-none",
              "text-muted-foreground hover:text-foreground aria-checked:text-foreground",
              "transition-transform duration-(--duration-press,120ms) ease-out active:scale-[0.97]",
              "focus-visible:ring-2 focus-visible:ring-ring/50",
              "disabled:pointer-events-none disabled:opacity-50",
              size === "sm" ? "h-8 px-2.5 text-sm" : "h-10 text-sm",
              // Until the thumb is measured (server render, first paint) the
              // selected segment paints its own background.
              !thumb && checked && "bg-background shadow-sm",
            )}
          >
            {o.label}
          </button>
        );
      })}
      {name !== undefined && value !== undefined ? <input type="hidden" name={name} value={value} /> : null}
    </div>
  );
}

function paddingX(el: HTMLElement): number {
  if (typeof getComputedStyle === "undefined") return 0;
  const style = getComputedStyle(el);
  return (parseFloat(style.paddingLeft) || 0) + (parseFloat(style.paddingRight) || 0);
}
