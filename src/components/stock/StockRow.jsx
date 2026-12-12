import StatusPill from "@/components/patterns/StatusPill";
import QuantityStepper from "@/components/patterns/QuantityStepper";
import { getStockStatus } from "@/lib/mood";

const QUANTITY_TONE = { low: "text-warning", out: "text-danger" };

/**
 * One item on the stock list: name, category, a status pill when it's low
 * or out, and a stepper. The welcome page renders the same row with sample
 * data, so its preview always matches the app.
 *
 * Without handlers it is display-only (the welcome page makes it inert).
 */
export default function StockRow({ product, onDecrease, onIncrease, onValueClick }) {
  const status = getStockStatus(product);
  const unit = product.units?.name;
  return (
    <li data-stock={status} className="flex items-center justify-between gap-3 py-3 pr-3 pl-4">
      <div className="min-w-0">
        <p className="truncate font-medium">{product.name}</p>
        <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
          {product.categories?.name && (
            <span className="text-sm text-muted-foreground">{product.categories.name}</span>
          )}
          {status !== "ok" && <StatusPill status={status} />}
        </div>
      </div>
      <QuantityStepper
        name={product.name}
        value={product.quantity}
        unit={unit}
        valueClassName={QUANTITY_TONE[status]}
        onDecrease={onDecrease}
        onIncrease={onIncrease}
        onValueClick={onValueClick}
        valueLabel={
          onValueClick
            ? `Set quantity of ${product.name}, ${product.quantity} ${unit ?? ""}`.trim()
            : undefined
        }
      />
    </li>
  );
}
