"use client";

import { useRef } from "react";
import { cn } from "@/lib/utils";

/**
 * A row of mutually exclusive options with a sliding pill (radiogroup).
 * Arrow keys move the selection, as in a native radio group.
 *
 * options: [{ value, label, icon? }]
 */
export function SegmentedControl({ label, options, value, onChange, className }) {
  const buttons = useRef([]);
  const selected = options.findIndex((o) => o.value === value);

  const move = (from, step) => {
    const next = (from + step + options.length) % options.length;
    onChange(options[next].value);
    buttons.current[next]?.focus();
  };

  const onKeyDown = (event, index) => {
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      event.preventDefault();
      move(index, 1);
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      event.preventDefault();
      move(index, -1);
    }
  };

  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={cn("relative grid rounded-[18px] bg-muted p-1.5", className)}
      style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}
    >
      {/* Concentric: 18px outer radius - 6px padding = 12px pill */}
      {selected >= 0 && (
        <span
          aria-hidden="true"
          className="absolute inset-y-1.5 left-1.5 rounded-lg bg-card shadow-card transition-transform duration-200 ease-out"
          style={{
            width: `calc((100% - 0.75rem) / ${options.length})`,
            transform: `translateX(${selected * 100}%)`,
          }}
        />
      )}
      {options.map((option, index) => {
        const checked = index === selected;
        const Icon = option.icon;
        return (
          <button
            key={option.value}
            ref={(el) => (buttons.current[index] = el)}
            type="button"
            role="radio"
            aria-checked={checked}
            tabIndex={checked || (selected < 0 && index === 0) ? 0 : -1}
            onClick={() => onChange(option.value)}
            onKeyDown={(event) => onKeyDown(event, index)}
            className="relative z-10 flex h-11 items-center justify-center gap-2 rounded-lg text-sm font-medium text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/60 aria-checked:text-foreground"
          >
            {Icon && <Icon size={16} strokeWidth={2} aria-hidden="true" />}
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
