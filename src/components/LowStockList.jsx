import Link from "next/link";
import { Plus, Tag } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import Bitbit from "@/components/mascot/Bitbit";
import PageHeader from "@/components/patterns/PageHeader";
import EmptyState from "@/components/patterns/EmptyState";
import StatusPill from "@/components/patterns/StatusPill";
import { getStockStatus } from "@/lib/mood";
import { cn } from "@/lib/utils";

export function isLowStock(product) {
  return product.quantity <= product.low_stock_threshold;
}

export default function LowStockList({ products }) {
  const lowStock = products.filter(isLowStock);

  if (lowStock.length === 0) {
    return (
      <div>
        <PageHeader title="Low Stock" count={0} countVariant="warning" />
        <EmptyState
          mood="happy"
          title="All items are well stocked"
          description="Nothing to restock right now."
        />
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title="Low Stock"
        count={lowStock.length}
        countVariant="warning"
        mascot={<Bitbit mood="worried" size={56} alt="" />}
      />

      <ul className="flex flex-col gap-2">
        {lowStock.map((product) => (
          <li key={product.id} className="rounded-card border bg-card p-4 shadow-card">
            <div className="flex items-start justify-between gap-3">
              <p className="font-medium">{product.name}</p>
              <StatusPill status={getStockStatus(product)} />
            </div>

            <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted-foreground">
              <span className="inline-flex items-center gap-1">
                <Tag size={14} aria-hidden="true" />
                {product.categories?.name ?? "—"}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-semibold text-foreground tabular-nums">
                {`${product.quantity} ${product.units?.name ?? ""}`.trim()}
              </span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">Min {product.low_stock_threshold}</span>
            </div>

            <Link
              href="/products"
              className={cn(buttonVariants({ variant: "outline" }), "mt-3 w-full")}
            >
              <Plus aria-hidden="true" />
              Restock via Products
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
