"use client";

import { useState } from "react";
import { Minus, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

const SIZES = {
  default: { button: "size-11", icon: 20, value: "min-w-10 text-lg" },
  lg: { button: "size-14", icon: 24, value: "min-w-20 text-4xl" },
};

/**
 * − value + for one item. 44px buttons (56px at size="lg"), a tabular number
 * that bumps when it changes, and names screen readers can tell apart:
 * "Decrease quantity of Rice". The value is an <output>, so a change is
 * announced.
 */
export default function QuantityStepper({
  name,
  value,
  unit,
  onDecrease,
  onIncrease,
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

  return (
    <div
      role="group"
      aria-label={`Quantity of ${name}`}
      className={cn("inline-flex items-center gap-1.5", className)}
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

      <span className={cn("flex flex-col items-center", s.value)}>
        {/* The live region stays mounted; only the number remounts to replay the bump */}
        <output aria-live="polite" className="block text-center leading-none font-semibold tabular-nums">
          <span key={bumps} className={cn("inline-block", bumps > 0 && "motion-safe:animate-bump")}>
            {value}
          </span>
        </output>
        {unit && size === "lg" && (
          <span className="mt-1.5 text-xs font-medium text-muted-foreground">{unit}</span>
        )}
      </span>

      <button
        type="button"
        onClick={onIncrease}
        disabled={disabled || atMax}
        aria-label={`Increase quantity of ${name}`}
        className={cn(buttonClass, "bg-primary text-primary-foreground hover:bg-primary/90")}
      >
        <Plus size={s.icon} strokeWidth={2.25} aria-hidden="true" />
      </button>
    </div>
  );
}
