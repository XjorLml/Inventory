"use client";

import { useRef, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowUpDown, Loader2 } from "lucide-react";
import { createSupabaseClient } from "@/lib/supabase/client";
import { Input } from "@/components/ui/input";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import Bitbit, { DEFAULT_TIPS } from "@/components/mascot/Bitbit";
import PageHeader, { formatCount } from "@/components/patterns/PageHeader";
import EmptyState from "@/components/patterns/EmptyState";
import StatusPill from "@/components/patterns/StatusPill";
import QuantityStepper from "@/components/patterns/QuantityStepper";
import FloatingAction from "@/components/patterns/FloatingAction";
import RainyNudge from "@/components/patterns/RainyNudge";
import { useOptimisticQuantities } from "@/hooks/useOptimisticQuantities";
import { countStock, getPantryMood, getStockStatus } from "@/lib/mood";
import { notify } from "@/lib/notify";
import { cn } from "@/lib/utils";

const SORT_OPTIONS = [
  { label: "Name A–Z", value: "name-asc" },
  { label: "Name Z–A", value: "name-desc" },
  { label: "Qty Low–High", value: "qty-asc" },
  { label: "Qty High–Low", value: "qty-desc" },
];

const PULL_SHOW = 24; // px of pull before the hint appears
const PULL_READY = 80; // px of pull that triggers a refresh on release

const ADD_ITEM_HREF = "/products?add=1";

const QUANTITY_TONE = { low: "text-warning", out: "text-danger" };

// What Bitbit says when tapped, from what's actually in the pantry
function tipsFor(mood, { out, low }) {
  if (mood === "sad") {
    return [
      `${formatCount(out, "item")} ran out. ${out === 1 ? "It's" : "They're"} at the top of your shopping list.`,
      ...DEFAULT_TIPS.sad.slice(1),
    ];
  }
  if (mood === "worried") {
    return [
      `${formatCount(low, "item")} ${low === 1 ? "is" : "are"} running low.`,
      ...DEFAULT_TIPS.worried.slice(1),
    ];
  }
  return DEFAULT_TIPS.happy;
}

export default function HomeClient({ products, categories }) {
  const supabase = createSupabaseClient();
  const router = useRouter();
  const [activeCategory, setActiveCategory] = useState("All");
  const [adjusting, setAdjusting] = useState(null);
  const [newQty, setNewQty] = useState(0);
  const [sort, setSort] = useState("name-asc");

  // Quantity changes show at once and save in the background
  const { quantityOf, setQuantity } = useOptimisticQuantities(
    products,
    (id, quantity) => supabase.from("products").update({ quantity }).eq("id", id),
    {
      onError: (product) => notify.error(`Couldn't update ${product.name}. Please try again.`),
      onSaved: () => router.refresh(),
    },
  );

  // Pull-to-refresh
  const [pull, setPull] = useState("idle"); // idle | pulling | ready
  const [refreshing, startRefresh] = useTransition();
  const touchStart = useRef(0);

  const handleTouchStart = (e) => {
    if (window.scrollY > 0) return;
    touchStart.current = e.touches[0].clientY;
  };

  const handleTouchMove = (e) => {
    if (window.scrollY > 0 || refreshing) return;
    const diff = e.touches[0].clientY - touchStart.current;
    setPull(diff > PULL_READY ? "ready" : diff > PULL_SHOW ? "pulling" : "idle");
  };

  const handleTouchEnd = () => {
    if (pull === "ready") startRefresh(() => router.refresh());
    setPull("idle");
  };

  // The pantry as Bitbit sees it, with quantities the user just changed
  const current = products.map((p) => ({ ...p, quantity: quantityOf(p) }));
  const counts = countStock(current);
  const mood = getPantryMood(current);

  // Count per category
  const categoryCounts = {};
  for (const p of current) {
    const name = p.categories?.name ?? "Uncategorized";
    categoryCounts[name] = (categoryCounts[name] || 0) + 1;
  }

  const filtered =
    activeCategory === "All"
      ? current
      : current.filter((p) => p.categories?.name === activeCategory);

  const sorted = [...filtered].sort((a, b) => {
    switch (sort) {
      case "name-desc": return b.name.localeCompare(a.name);
      case "qty-asc": return a.quantity - b.quantity;
      case "qty-desc": return b.quantity - a.quantity;
      default: return a.name.localeCompare(b.name);
    }
  });

  const openAdjust = (product) => {
    setAdjusting(product);
    setNewQty(product.quantity);
  };

  const handleSaveQty = () => {
    const qtyNum = Number(newQty);
    if (newQty === "" || isNaN(qtyNum) || qtyNum < 0) {
      notify.error("Please enter a valid quantity");
      return;
    }
    const product = adjusting;
    setAdjusting(null);
    if (qtyNum !== product.quantity) setQuantity(product, qtyNum);
  };

  const empty = products.length === 0;

  return (
    <div onTouchStart={handleTouchStart} onTouchMove={handleTouchMove} onTouchEnd={handleTouchEnd}>
      {/* Pull-to-refresh hint */}
      {(pull !== "idle" || refreshing) && (
        <div
          role="status"
          className="mb-3 flex justify-center motion-safe:animate-in motion-safe:fade-in"
        >
          <span className="inline-flex items-center gap-2 rounded-full bg-card px-3 py-1.5 text-sm font-medium text-muted-foreground shadow-card">
            {refreshing ? (
              <Loader2 size={16} className="motion-safe:animate-spin" aria-hidden="true" />
            ) : (
              <ArrowDown
                size={16}
                aria-hidden="true"
                className={cn("transition-transform duration-200", pull === "ready" && "rotate-180")}
              />
            )}
            {refreshing ? "Refreshing…" : pull === "ready" ? "Release to refresh" : "Pull to refresh"}
          </span>
        </div>
      )}

      <PageHeader
        title="Stock List"
        count={products.length}
        mascot={
          !empty && (
            <Bitbit
              mood={mood}
              size={56}
              interactive
              tips={tipsFor(mood, counts)}
              tipPlacement="bottom-start"
            />
          )
        }
        actions={
          !empty && (
            <div className="relative">
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                aria-label="Sort items"
                className="h-9 cursor-pointer appearance-none rounded-full border bg-card pr-8 pl-3 text-sm font-medium text-foreground outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/60"
              >
                {SORT_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
              <ArrowUpDown
                size={14}
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-muted-foreground"
              />
            </div>
          )
        }
      />

      {empty ? (
        <EmptyState
          mood="sad"
          title="No items yet"
          description="Add the things you keep at home, and Bitbit will keep count."
          action={
            <Link href={ADD_ITEM_HREF} className={buttonVariants()}>
              Add your first item
            </Link>
          }
        />
      ) : (
        <>
          <RainyNudge products={current} />

          {/* Category filter chips. The fade hints that the row scrolls. */}
          <div className="-mx-4 mb-4 [mask-image:linear-gradient(to_right,transparent,black_1rem,black_calc(100%-2rem),transparent)]">
            <div className="no-scrollbar flex gap-2 overflow-x-auto px-4 py-1">
              {["All", ...categories.map((c) => c.name)].map((cat) => {
                const count = cat === "All" ? products.length : categoryCounts[cat] || 0;
                const active = activeCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setActiveCategory(cat)}
                    aria-pressed={active}
                    className={cn(
                      "relative flex h-9 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-sm font-medium whitespace-nowrap transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/60",
                      // 44px tall hit area on a 36px chip
                      "after:absolute after:inset-x-0 after:-inset-y-1",
                      active
                        ? "bg-primary text-primary-foreground"
                        : "border bg-card text-muted-foreground hover:text-foreground",
                    )}
                  >
                    {cat}
                    <span
                      className={cn(
                        "text-xs tabular-nums",
                        active ? "text-primary-foreground/75" : "text-muted-foreground",
                      )}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {sorted.length === 0 ? (
            <EmptyState
              mood="worried"
              size="sm"
              title={`Nothing in ${activeCategory} yet`}
              description="Items you add to this category show up here."
              action={
                <Button variant="outline" onClick={() => setActiveCategory("All")}>
                  Show all
                </Button>
              }
            />
          ) : (
            <ul className="flex flex-col gap-2">
              {sorted.map((product) => {
                const status = getStockStatus(product);
                return (
                  <li
                    key={product.id}
                    data-stock={status}
                    className="flex items-center justify-between gap-3 rounded-card border bg-card py-3 pr-3 pl-4 shadow-card"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-medium">{product.name}</p>
                      <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
                        {product.categories?.name && (
                          <span className="text-sm text-muted-foreground">
                            {product.categories.name}
                          </span>
                        )}
                        {status !== "ok" && <StatusPill status={status} />}
                      </div>
                    </div>
                    <QuantityStepper
                      name={product.name}
                      value={product.quantity}
                      unit={product.units?.name}
                      valueClassName={QUANTITY_TONE[status]}
                      onDecrease={() => setQuantity(product, Math.max(0, product.quantity - 1))}
                      onIncrease={() => setQuantity(product, product.quantity + 1)}
                      onValueClick={() => openAdjust(product)}
                      valueLabel={`Set quantity of ${product.name}, ${product.quantity} ${product.units?.name ?? ""}`.trim()}
                    />
                  </li>
                );
              })}
            </ul>
          )}

          <FloatingAction label="Add item" href={ADD_ITEM_HREF} />
        </>
      )}

      {/* Set an exact quantity */}
      {adjusting && (
        <Dialog open={!!adjusting} onOpenChange={() => setAdjusting(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Adjust Quantity</DialogTitle>
              <DialogDescription>{adjusting.name}</DialogDescription>
            </DialogHeader>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSaveQty();
              }}
              className="flex flex-col items-center gap-4 py-2"
            >
              <QuantityStepper
                size="lg"
                name={adjusting.name}
                value={newQty}
                unit={adjusting.units?.name}
                onDecrease={() => setNewQty((q) => Math.max(0, Number(q) - 1))}
                onIncrease={() => setNewQty((q) => Number(q) + 1)}
              />

              <label className="flex flex-col items-center gap-1.5 text-sm font-medium text-muted-foreground">
                Or type the amount
                <Input
                  type="number"
                  inputMode="decimal"
                  min={0}
                  value={newQty}
                  onChange={(e) => setNewQty(e.target.value)}
                  className="w-32 text-center"
                />
              </label>

              <Button type="submit" className="w-full">
                Done
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
