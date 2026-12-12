"use client";

import { Bot, LayoutDashboard, Plus, Settings, ShoppingCart } from "lucide-react";
import Logo from "@/components/brand/Logo";
import Bitbit from "@/components/mascot/Bitbit";
import PageHeader from "@/components/patterns/PageHeader";
import ListGroup from "@/components/patterns/ListGroup";
import SortSelect from "@/components/patterns/SortSelect";
import StockRow from "@/components/stock/StockRow";
import CategoryChips from "@/components/stock/CategoryChips";
import { useTheme } from "@/components/theme/ThemeProvider";
import { buttonVariants } from "@/components/ui/button";
import { getPantryMood } from "@/lib/mood";
import { cn } from "@/lib/utils";

const item = (id, name, quantity, min, category, unit) => ({
  id,
  name,
  quantity,
  low_stock_threshold: min,
  categories: { name: category },
  units: { name: unit },
});

// A sample pantry, drawn with the stock list's own components (header,
// chips, rows), so the preview can't drift from the app
const ROWS = [
  item("w", "Bottled water", 18, 12, "Emergency", "bottles"),
  item("c", "Candles", 2, 6, "Emergency", "pcs"),
  item("r", "Rice", 4, 2, "Grains", "kg"),
  item("s", "Sardines", 5, 3, "Canned goods", "cans"),
];

const CHIPS = [
  { name: "All", count: 12 },
  { name: "Emergency", count: 5, emergency: true, short: 1 },
  { name: "Grains", count: 3 },
  { name: "Canned goods", count: 4 },
];

const SORT = [{ label: "Name A–Z", value: "name-asc" }];

const NAV = [
  [LayoutDashboard, "Home"],
  [ShoppingCart, "Shopping"],
  [Bot, "AI"],
  [Settings, "Settings"],
];

const noop = () => {};

/**
 * The welcome page's phone: the stock list at a real phone width (360px),
 * scaled down with zoom. Inert, so nothing in it can be focused or tapped;
 * screen readers get its label instead.
 */
export default function PhoneMockup() {
  const { resolvedTheme } = useTheme();
  const screenTheme = resolvedTheme ?? "light";

  return (
    <div
      role="img"
      aria-label="Preview of the stock list"
      className="relative mx-auto w-[260px] sm:w-[290px]"
    >
      {/* Bezel */}
      <div
        inert
        aria-hidden="true"
        className="relative rounded-[2.75rem] bg-popover p-2.5 shadow-2xl shadow-black/50 ring-1 ring-white/15"
      >
        {/* Screen: the visitor's theme, so the switch in the top bar visibly
            does something on the always-dark hero. Light until hydrated. */}
        <div
          data-theme={screenTheme}
          className={cn(screenTheme, "overflow-hidden rounded-[2.25rem] bg-background text-foreground")}
        >
          {/* 360px wide, zoomed to the screen: 240px, then 270px from sm */}
          <div className="w-[360px] [zoom:0.6667] sm:[zoom:0.75]">
            <div className="flex justify-center bg-card pt-3 pb-1.5">
              <div className="h-7 w-28 rounded-full bg-foreground/90" />
            </div>

            <div className="border-b bg-card px-4 pt-1 pb-3">
              <Logo markSize={30} wordmarkClassName="text-[1.375rem]" />
            </div>

            <div className="px-4 pt-4 pb-3">
              <PageHeader
                as="p"
                title="Stock list"
                count={12}
                mascot={<Bitbit mood={getPantryMood(ROWS)} size={56} alt="" />}
                actions={
                  <span className={buttonVariants({ size: "sm" })}>
                    <Plus aria-hidden="true" />
                    Add item
                  </span>
                }
              />

              <div className="mb-4 flex items-center gap-2">
                <div className="min-w-0 flex-1 overflow-hidden [mask-image:linear-gradient(to_right,black_calc(100%-1.5rem),transparent)]">
                  <CategoryChips chips={CHIPS} active="All" />
                </div>
                <SortSelect label="Sort items" value="name-asc" onChange={noop} options={SORT} />
              </div>

              <ListGroup>
                {ROWS.map((product) => (
                  <StockRow key={product.id} product={product} />
                ))}
              </ListGroup>
            </div>

            {/* The floating nav, as in AppShell's BottomNav */}
            <div className="px-3 pt-1 pb-5">
              <div className="relative grid grid-cols-4 rounded-[24px] border bg-card p-1.5 shadow-raised">
                <span className="absolute inset-y-1.5 left-1.5 w-[calc((100%-0.75rem)/4)] rounded-[18px] bg-primary/10" />
                {NAV.map(([Icon, label], i) => (
                  <span
                    key={label}
                    className={cn(
                      "relative flex h-14 flex-col items-center justify-center gap-0.5 text-xs",
                      i === 0 ? "font-semibold text-primary" : "font-medium text-muted-foreground",
                    )}
                  >
                    <Icon size={24} strokeWidth={i === 0 ? 2.5 : 2} />
                    {label}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
