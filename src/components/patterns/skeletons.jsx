// Building blocks for the loading.tsx screens. Each mirrors the layout of
// the screen it stands in for, so content doesn't jump when it arrives.
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

/** Wraps a loading screen: one polite status for screen readers. */
export function LoadingScreen({ label, children }) {
  return (
    <div role="status" aria-live="polite">
      <span className="sr-only">{label}</span>
      {children}
    </div>
  );
}

/** Matches PageHeader: a 24px title and an optional count badge or action. */
export function PageHeaderSkeleton({ count = true, action = false }) {
  return (
    <div className="mb-5 flex items-center gap-3">
      <div className="flex flex-1 items-center gap-2.5">
        <Skeleton className="h-8 w-36 rounded-lg" />
        {count && <Skeleton className="h-5 w-16 rounded-full" />}
      </div>
      {action && <Skeleton className="h-11 w-28 rounded-[var(--radius-control)]" />}
    </div>
  );
}

/** A row of filter chips. */
export function ChipsSkeleton({ count = 5 }) {
  return (
    <div className="mb-4 flex gap-2 overflow-hidden">
      {Array.from({ length: count }, (_, i) => (
        <Skeleton key={i} className="h-9 w-20 shrink-0 rounded-full" />
      ))}
    </div>
  );
}

/** A card-shaped row: name and detail lines, with optional trailing controls. */
export function RowSkeleton({ trailing = "stepper", footer = false, className }) {
  return (
    <div className={cn("rounded-card border bg-card p-4 shadow-card", className)}>
      <div className="flex items-center justify-between gap-3">
        <div className="flex-1 space-y-2">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-3 w-20" />
        </div>
        {trailing === "stepper" && (
          <div className="flex items-center gap-1.5">
            <Skeleton className="size-11 rounded-full" />
            <Skeleton className="h-5 w-8" />
            <Skeleton className="size-11 rounded-full" />
          </div>
        )}
        {trailing === "pill" && <Skeleton className="h-6 w-20 rounded-full" />}
        {trailing === "actions" && (
          <div className="flex gap-1">
            <Skeleton className="size-11 rounded-[var(--radius-control)]" />
            <Skeleton className="size-11 rounded-[var(--radius-control)]" />
          </div>
        )}
      </div>
      {footer && <Skeleton className="mt-3 h-11 w-full rounded-[var(--radius-control)]" />}
    </div>
  );
}

/** A vertical list of rows. */
export function ListSkeleton({ rows = 5, ...row }) {
  return (
    <div className="flex flex-col gap-2">
      {Array.from({ length: rows }, (_, i) => (
        <RowSkeleton key={i} {...row} />
      ))}
    </div>
  );
}

/** A search field. */
export function SearchSkeleton() {
  return <Skeleton className="mb-4 h-11 w-full rounded-[var(--radius-control)]" />;
}
