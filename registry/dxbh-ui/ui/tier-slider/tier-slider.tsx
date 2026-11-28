"use client";

import { useId, useState, type ChangeEvent, type HTMLAttributes, type ReactNode } from "react";
import { cn } from "@/registry/dxbh-ui/lib/utils";
import { useReducedMotion } from "@/registry/dxbh-ui/hooks/use-reduced-motion";

export type Tier = {
  /** The quantity this stop stands for, e.g. 25 seats. Must be unique. */
  value: number;
  /** Price at this stop. Numbers go through `formatPrice`. */
  price: number | string;
  /** Optional line under the price, e.g. "per month". */
  caption?: ReactNode;
};

export type TierSliderProps = Omit<HTMLAttributes<HTMLDivElement>, "onChange" | "defaultValue"> & {
  /** Stops in ascending order. The thumb rests only on these. */
  tiers: readonly Tier[];
  /** Selected tier value. Pass with `onValueChange` to control it. */
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number, tier: Tier) => void;
  /** Visible label and accessible name, e.g. "Seats". */
  label: ReactNode;
  /** Formats a tier value for the readout and screen readers. */
  formatValue?: (value: number) => string;
  /** Formats numeric prices. Defaults to whole US dollars. */
  formatPrice?: (price: number) => string;
  /** Extra description, linked with aria-describedby. */
  hint?: ReactNode;
  name?: string;
  disabled?: boolean;
};

const defaultPrice = (price: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(price);
const defaultValueFormat = (value: number) => value.toLocaleString("en-US");

/** Index of the first tier at or above `value`, so you always see what your money buys. */
export function tierIndexFor(tiers: readonly Tier[], value: number | undefined): number {
  if (tiers.length === 0 || value === undefined) return 0;
  const i = tiers.findIndex((t) => t.value >= value);
  return i === -1 ? tiers.length - 1 : i;
}

// Every price stays mounted in one grid cell and cross-fades with a little
// blur, so a change reads as one number morphing. Transitions retarget when
// the thumb moves again mid-fade.
const swap =
  "col-start-1 row-start-1 transition-[opacity,filter] duration-(--duration-popover,180ms) ease-out motion-reduce:blur-none";

/**
 * Pick a quantity from a fixed set of price tiers with a native range input.
 * The price cross-fades as the thumb moves between stops.
 */
export function TierSlider({
  tiers,
  value: valueProp,
  defaultValue,
  onValueChange,
  label,
  formatValue = defaultValueFormat,
  formatPrice = defaultPrice,
  hint,
  name,
  disabled = false,
  className,
  id: idProp,
  ...props
}: TierSliderProps) {
  const reactId = useId();
  const id = idProp ?? reactId;
  const inputId = `${id}-input`;
  const hintId = `${id}-hint`;
  const [inner, setInner] = useState(() => tiers[tierIndexFor(tiers, defaultValue)]?.value);
  const index = tierIndexFor(tiers, valueProp !== undefined ? valueProp : inner);
  const tier = tiers[index];
  // Keyboard steps repeat; the price swaps instantly for them.
  const [instant, setInstant] = useState(false);
  const reduced = useReducedMotion();

  if (!tier) return null;

  const price = (t: Tier) => (typeof t.price === "number" ? formatPrice(t.price) : t.price);
  const last = tiers.length - 1;
  const fill = last > 0 ? (index / last) * 100 : 100;

  const onChange = (event: ChangeEvent<HTMLInputElement>) => {
    const next = tiers[Number(event.currentTarget.value)];
    if (!next || next.value === tier.value) return;
    if (valueProp === undefined) setInner(next.value);
    onValueChange?.(next.value, next);
  };

  return (
    <div className={cn("flex flex-col gap-3", className)} id={id} {...props}>
      <div className="flex items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <label htmlFor={inputId} className="text-sm font-medium text-foreground">
            {label}
          </label>
          <span className="text-2xl font-semibold text-foreground tabular-nums">{formatValue(tier.value)}</span>
        </div>
        <div aria-hidden="true" className="grid justify-items-end text-right">
          {tiers.map((t, i) => (
            <span
              key={t.value}
              data-active={i === index || undefined}
              className={cn(
                swap,
                "flex flex-col items-end",
                (instant || reduced) && "transition-none",
                i === index ? "opacity-100 blur-none" : "opacity-0 blur-[2px]",
              )}
            >
              <span className="text-2xl font-semibold text-foreground tabular-nums">{price(t)}</span>
              {t.caption ? <span className="text-xs text-muted-foreground">{t.caption}</span> : null}
            </span>
          ))}
        </div>
      </div>
      <input
        id={inputId}
        type="range"
        min={0}
        max={last}
        step={1}
        value={index}
        disabled={disabled}
        aria-valuetext={`${formatValue(tier.value)}, ${price(tier)}`}
        aria-describedby={hint ? hintId : undefined}
        onChange={onChange}
        onKeyDown={() => setInstant(true)}
        onPointerDown={() => setInstant(false)}
        style={{
          // Set on the input itself, so no children recalculate styles.
          background: `linear-gradient(to right, var(--foreground) ${fill}%, var(--muted) ${fill}%) center / 100% 0.5rem no-repeat`,
        }}
        className={cn(
          "h-11 w-full cursor-pointer appearance-none rounded-full bg-transparent outline-none touch-pan-y",
          "disabled:cursor-default disabled:opacity-50",
          "[&::-webkit-slider-thumb]:size-6 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border [&::-webkit-slider-thumb]:border-foreground/10 [&::-webkit-slider-thumb]:bg-background [&::-webkit-slider-thumb]:shadow-md",
          "[&::-webkit-slider-thumb]:[transition:transform_var(--duration-press,120ms)_var(--ease-out,cubic-bezier(0.23,1,0.32,1))]",
          "[&:active::-webkit-slider-thumb]:[transform:scale(0.97)]",
          "[&::-moz-range-thumb]:size-6 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border [&::-moz-range-thumb]:border-foreground/10 [&::-moz-range-thumb]:bg-background [&::-moz-range-thumb]:shadow-md",
          "[&::-moz-range-thumb]:[transition:transform_var(--duration-press,120ms)_var(--ease-out,cubic-bezier(0.23,1,0.32,1))]",
          "[&:active::-moz-range-thumb]:[transform:scale(0.97)]",
          "focus-visible:[&::-webkit-slider-thumb]:ring-2 focus-visible:[&::-webkit-slider-thumb]:ring-ring/50",
          "focus-visible:[&::-moz-range-thumb]:ring-2 focus-visible:[&::-moz-range-thumb]:ring-ring/50",
        )}
      />
      {name !== undefined ? <input type="hidden" name={name} value={tier.value} /> : null}
      <div aria-hidden="true" className="flex justify-between text-xs text-muted-foreground tabular-nums">
        <span>{formatValue(tiers[0].value)}</span>
        <span>{formatValue(tiers[last].value)}</span>
      </div>
      {hint ? (
        <p id={hintId} className="text-sm text-muted-foreground">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
