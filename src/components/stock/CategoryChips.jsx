import { Umbrella } from "lucide-react";
import { formatCount } from "@/components/patterns/PageHeader";
import { cn } from "@/lib/utils";

/**
 * The stock list's category filter: a row of pressable chips with counts.
 * An emergency chip (the typhoon kit) carries an umbrella, and a dot when
 * something in it needs restocking.
 *
 * chips: [{ name, count, emergency?, short? }]. Without onChange the chips
 * are display-only (the welcome page's preview).
 */
export default function CategoryChips({ chips, active, onChange, className }) {
  return (
    <div className={cn("no-scrollbar flex gap-2 overflow-x-auto py-1", className)}>
      {chips.map(({ name, count, emergency, short }) => {
        const pressed = active === name;
        return (
          <button
            key={name}
            type="button"
            onClick={onChange ? () => onChange(name) : undefined}
            aria-pressed={pressed}
            className={cn(
              "relative flex h-9 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-sm font-medium whitespace-nowrap transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/60",
              // 44px tall hit area on a 36px chip
              "after:absolute after:inset-x-0 after:-inset-y-1",
              pressed
                ? "bg-primary text-primary-foreground"
                : "border bg-card text-muted-foreground hover:text-foreground",
            )}
          >
            {emergency && (
              <Umbrella
                size={15}
                aria-hidden="true"
                className={pressed ? "text-primary-foreground" : "text-rain"}
              />
            )}
            {name}
            <span
              className={cn(
                "text-xs tabular-nums",
                pressed ? "text-primary-foreground/75" : "text-muted-foreground",
              )}
            >
              {count}
            </span>
            {emergency && short > 0 && (
              <>
                <span
                  aria-hidden="true"
                  className="absolute top-0.5 right-0.5 size-2.5 rounded-full border-2 border-background bg-warning"
                />
                <span className="sr-only">, {formatCount(short, "item")} to restock</span>
              </>
            )}
          </button>
        );
      })}
    </div>
  );
}
