import { Check, PackageX, TriangleAlert } from "lucide-react";
import { cn } from "@/lib/utils";

// Never colour alone: every status has its own icon and words
export const STATUS = {
  ok: { label: "In stock", Icon: Check, className: "bg-success-soft text-success" },
  low: { label: "Low stock", Icon: TriangleAlert, className: "bg-warning-soft text-warning" },
  out: { label: "Out of stock", Icon: PackageX, className: "bg-danger-soft text-danger" },
};

/** An item's stock status: "ok", "low" or "out" (see getStockStatus). */
export default function StatusPill({ status, className }) {
  const { label, Icon, className: tone } = STATUS[status] ?? STATUS.ok;
  return (
    <span
      data-status={status}
      className={cn(
        "inline-flex h-6 shrink-0 items-center gap-1 rounded-full px-2 text-xs font-semibold whitespace-nowrap",
        tone,
        className,
      )}
    >
      <Icon size={14} strokeWidth={2.25} aria-hidden="true" />
      {label}
    </span>
  );
}
