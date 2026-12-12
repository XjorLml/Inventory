import Link from "next/link";
import { CircleCheck, Plus, Tag } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function isLowStock(product) {
  return product.quantity <= product.low_stock_threshold;
}

export default function LowStockList({ products }) {
  const lowStock = products.filter(isLowStock);

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold">Low Stock</h2>
        <Badge variant="warning">
          {lowStock.length} {lowStock.length === 1 ? "item" : "items"}
        </Badge>
      </div>

      {/* Empty state: good news */}
      {lowStock.length === 0 && (
        <div className="flex flex-col items-center text-center py-24 text-muted-foreground">
          <CircleCheck size={48} className="mb-3 text-success" aria-hidden="true" />
          <p className="font-medium text-foreground">All items are well stocked</p>
          <p className="text-sm mt-1">Nothing to restock right now</p>
        </div>
      )}

      {/* Low stock cards */}
      <ul className="flex flex-col gap-3">
        {lowStock.map((product) => (
          <li
            key={product.id}
            className="bg-warning-soft border border-warning/30 rounded-xl px-4 py-3"
          >
            {/* Top row */}
            <div className="flex items-start justify-between mb-1">
              <p className="font-semibold text-sm">{product.name}</p>
              <Badge variant="warning" className="text-xs">
                Low Stock
              </Badge>
            </div>

            {/* Details */}
            <div className="flex items-center gap-2 text-xs text-muted-foreground mb-3">
              <span className="inline-flex items-center gap-1">
                <Tag size={12} aria-hidden="true" />
                {product.categories?.name ?? "—"}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-semibold text-warning tabular-nums">
                {product.quantity} {product.units?.name ?? ""}
              </span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">Min: {product.low_stock_threshold}</span>
            </div>

            {/* Restock shortcut */}
            <Link
              href="/products"
              className={cn(buttonVariants({ variant: "outline", size: "sm" }), "w-full")}
            >
              <Plus size={16} aria-hidden="true" />
              Restock via Products
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
