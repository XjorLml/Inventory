"use client";

import { useState } from "react";
import { Minus, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

const SIZES = {
  default: { button: "size-11", icon: 20, value: "min-w-12 text-lg" },
  lg: { button: "size-14", icon: 24, value: "min-w-20 text-4xl" },
};

/**
 * − value + for one item. 44px buttons (56px at size="lg"), a tabular number
 * that bumps when it changes, and names screen readers can tell apart:
 * "Decrease quantity of Rice". The value is an <output>, so a change is
 * announced.
 *
 * onValueClick turns the number into a button (for example to open a sheet
 * where the exact amount can be typed); valueLabel names it.
 */
export default function QuantityStepper({
  name,
  value,
  unit,
  onDecrease,
  onIncrease,
  onValueClick,
  valueLabel,
  valueClassName,
  min = 0,
  max,
  disabled = false,
  size = "default",
  className,
}) {
  const s = SIZES[size] ?? SIZES.default;

  // Bump only when the value changes, not on first render
  const [shown, setShown] = useState(value);
  const [bumps, setBumps] = useState(0);
  if (value !== shown) {
    setShown(value);
    setBumps((n) => n + 1);
  }

  const number = Number(value);
  const atMin = Number.isFinite(number) && number <= min;
  const atMax = max != null && Number.isFinite(number) && number >= max;

  const buttonClass = cn(
    s.button,
    "inline-flex shrink-0 items-center justify-center rounded-full transition-[background-color,transform] duration-150 outline-none focus-visible:ring-3 focus-visible:ring-ring/60 motion-safe:active:scale-90 disabled:pointer-events-none disabled:opacity-40",
  );

  const valueContent = (
    <>
      {/* The live region stays mounted; only the number remounts to replay the bump */}
      <output
        aria-live="polite"
        className={cn("block text-center leading-none font-semibold tabular-nums", valueClassName)}
      >
        <span key={bumps} className={cn("inline-block", bumps > 0 && "motion-safe:animate-bump")}>
          {value}
        </span>
      </output>
      {unit && (
        <span
          className={cn(
            "font-medium text-muted-foreground",
            size === "lg" ? "mt-1.5 text-xs" : "mt-0.5 text-[0.6875rem] leading-none",
          )}
        >
          {unit}
        </span>
      )}
    </>
  );

  return (
    <div
      role="group"
      aria-label={`Quantity of ${name}`}
      className={cn("inline-flex items-center gap-1", className)}
    >
      <button
        type="button"
        onClick={onDecrease}
        disabled={disabled || atMin}
        aria-label={`Decrease quantity of ${name}`}
        className={cn(buttonClass, "border border-input bg-card text-foreground hover:bg-muted")}
      >
        <Minus size={s.icon} strokeWidth={2.25} aria-hidden="true" />
      </button>

      {onValueClick ? (
        <button
          type="button"
          onClick={onValueClick}
          disabled={disabled}
          aria-label={valueLabel ?? `Set quantity of ${name}`}
          className={cn(
            "flex min-h-11 flex-col items-center justify-center rounded-[var(--radius-control)] px-1 transition-colors outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/60",
            s.value,
          )}
        >
          {valueContent}
        </button>
      ) : (
        <span className={cn("flex flex-col items-center", s.value)}>{valueContent}</span>
      )}

      <button
        type="button"
        onClick={onIncrease}
        disabled={disabled || atMax}
        aria-label={`Increase quantity of ${name}`}
        className={cn(buttonClass, "border border-primary/40 bg-primary/10 text-primary hover:bg-primary/20")}
      >
        <Plus size={s.icon} strokeWidth={2.25} aria-hidden="true" />
      </button>
    </div>
  );
}
