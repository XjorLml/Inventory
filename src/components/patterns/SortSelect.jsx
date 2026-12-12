import { ArrowUpDown } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * A native select styled as a pill, for sorting a list. Native, so phones
 * open their own picker. label is its accessible name ("Sort items").
 * size "sm" (36px) sits beside chips; "default" (44px) beside an input.
 */
export default function SortSelect({ label, value, onChange, options, size = "sm", className }) {
  return (
    <div className={cn("relative shrink-0", className)}>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-label={label}
        className={cn(
          size === "sm" ? "h-9" : "h-11",
          "cursor-pointer appearance-none rounded-full border bg-card pr-8 pl-3 text-sm font-medium text-foreground outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/60",
        )}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <ArrowUpDown
        size={14}
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-muted-foreground"
      />
    </div>
  );
}
