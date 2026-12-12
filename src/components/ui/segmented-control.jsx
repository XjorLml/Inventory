"use client";

import { useRef } from "react";
import { cn } from "@/lib/utils";

/** Ids that tie a tab to its panel (tabs variant). */
export const tabId = (idBase, value) => `${idBase}-tab-${value}`;
export const panelId = (idBase, value) => `${idBase}-panel-${value}`;

/** Props for the panel that belongs to the selected tab. */
export function tabPanelProps(idBase, value) {
  return {
    role: "tabpanel",
    id: panelId(idBase, value),
    "aria-labelledby": tabId(idBase, value),
    tabIndex: 0,
  };
}

/**
 * A row of mutually exclusive options with a sliding pill.
 *
 * variant="radio" (default) is a radiogroup, for a setting such as the theme.
 * variant="tabs" is a tablist that switches panels: pass idBase and render
 * the panel with tabPanelProps(idBase, value).
 *
 * Arrow keys (and Home/End) move the selection, as in a native radio group.
 *
 * options: [{ value, label, icon? }]
 */
export function SegmentedControl({
  label,
  options,
  value,
  onChange,
  variant = "radio",
  idBase,
  className,
}) {
  const buttons = useRef([]);
  const selected = options.findIndex((o) => o.value === value);
  const tabs = variant === "tabs";

  const select = (index) => {
    onChange(options[index].value);
    buttons.current[index]?.focus();
  };

  const onKeyDown = (event, index) => {
    const last = options.length - 1;
    const next = {
      ArrowRight: index === last ? 0 : index + 1,
      ArrowDown: index === last ? 0 : index + 1,
      ArrowLeft: index === 0 ? last : index - 1,
      ArrowUp: index === 0 ? last : index - 1,
      Home: 0,
      End: last,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    select(next);
  };

  return (
    <div
      role={tabs ? "tablist" : "radiogroup"}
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
        const semantics = tabs
          ? {
              role: "tab",
              id: tabId(idBase, option.value),
              "aria-selected": checked,
              "aria-controls": panelId(idBase, option.value),
            }
          : { role: "radio", "aria-checked": checked };
        return (
          <button
            key={option.value}
            ref={(el) => (buttons.current[index] = el)}
            type="button"
            {...semantics}
            tabIndex={checked || (selected < 0 && index === 0) ? 0 : -1}
            onClick={() => onChange(option.value)}
            onKeyDown={(event) => onKeyDown(event, index)}
            className={cn(
              "relative z-10 flex h-11 items-center justify-center gap-2 rounded-lg text-sm font-medium text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/60",
              checked && "text-foreground",
            )}
          >
            {Icon && <Icon size={16} strokeWidth={2} aria-hidden="true" />}
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
