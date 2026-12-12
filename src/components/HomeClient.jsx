"use client";

import { useRef, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowDown, Loader2, Plus, Umbrella } from "lucide-react";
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
import QuantityStepper from "@/components/patterns/QuantityStepper";
import RainyNudge from "@/components/patterns/RainyNudge";
import SortSelect from "@/components/patterns/SortSelect";
import ListGroup from "@/components/patterns/ListGroup";
import StockRow from "@/components/stock/StockRow";
import CategoryChips from "@/components/stock/CategoryChips";
import WeatherChip from "@/components/weather/WeatherChip";
import { useOptimisticQuantities } from "@/hooks/useOptimisticQuantities";
import { countStock, getPantryMood, isLow } from "@/lib/mood";
import { getRainReadiness, isEmergencyCategory } from "@/lib/emergency";
import { useLocalWeather } from "@/lib/local-weather";
import { getSeason, seasonCountdown, seasonHeadline } from "@/lib/season";
import { alertHeadline } from "@/lib/weather";
import { notify } from "@/lib/notify";
import { cn } from "@/lib/utils";

const SORT_OPTIONS = [
  { label: "Name A–Z", value: "name-asc" },
  { label: "Name Z–A", value: "name-desc" },
  { label: "Fewest first", value: "qty-asc" },
  { label: "Most first", value: "qty-desc" },
];

const PULL_SHOW = 24; // px of pull before the hint appears
const PULL_READY = 80; // px of pull that triggers a refresh on release

const ADD_ITEM_HREF = "/products?add=1";

// A tip about the rainy season and the typhoon kit, whatever the month
function seasonTip(season, kit) {
  if (season.status === "during") {
    return "It's rainy season. Keep candles and a flashlight where you can find them in the dark.";
  }
  if (season.status === "before") return `${seasonHeadline(season)}. Now's the time to stock up.`;
  if (kit.total === 0) return "Make an Emergency category for your typhoon kit, and I'll watch it too.";
  if (kit.short > 0) {
    return `${formatCount(kit.short, "emergency item")} ${kit.short === 1 ? "needs" : "need"} restocking before the rains.`;
  }
  return "Your emergency kit is ready for the rains.";
}

// A tip about the weather outside, when it's on and worth a word
function weatherTip(alert) {
  const headline = alertHeadline(alert);
  if (alert.kind === "storm") {
    return `${headline}. Check the emergency kit, and PAGASA for official warnings.`;
  }
  if (alert.kind === "raining") return `${headline}. Good day to cook from the pantry.`;
  return `${headline}. Need anything? Go before it pours.`;
}

// What Bitbit says when tapped, from what's actually in the pantry
function tipsFor(mood, { out, low }, rainTip) {
  if (mood === "sad") {
    return [
      `${formatCount(out, "item")} ran out. ${out === 1 ? "It's" : "They're"} at the top of your shopping list.`,
      rainTip,
      ...DEFAULT_TIPS.sad.slice(1),
    ];
  }
  if (mood === "worried") {
    return [
      `${formatCount(low, "item")} ${low === 1 ? "is" : "are"} running low.`,
      rainTip,
      ...DEFAULT_TIPS.worried.slice(1),
    ];
  }
  return [DEFAULT_TIPS.happy[0], rainTip, ...DEFAULT_TIPS.happy.slice(1)];
}

// How the typhoon kit in one emergency category is doing
function KitSummary({ items, season }) {
  const short = items.filter(isLow).length;
  const ready = items.length - short;
  return (
    <div className="mb-3 flex items-start gap-2.5 rounded-[var(--radius-control)] bg-rain-soft px-3 py-2.5">
      <Umbrella size={18} aria-hidden="true" className="mt-0.5 shrink-0 text-rain" />
      <div className="min-w-0 text-sm">
        <p className="font-medium">
          {short === 0 ? (
            <>All {formatCount(items.length, "item")} ready for the rains</>
          ) : (
            <>
              <span className="tabular-nums">
                {ready} of {items.length}
              </span>{" "}
              ready for the rains
            </>
          )}
        </p>
        <p className="text-muted-foreground">{seasonCountdown(season)}</p>
      </div>
    </div>
  );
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
  const season = getSeason();
  const local = useLocalWeather();
  const alert = local.alert;
  const rainTip = alert ? weatherTip(alert) : seasonTip(season, getRainReadiness(current));
  // Bitbit bobs while it's raining or stormy outside, not for rain that's only forecast
  const wet = Boolean(alert && alert.kind !== "rain-soon" && alert.inHours === 0);

  // Count per category, and what needs restocking in each
  const categoryCounts = {};
  const categoryShort = {};
  for (const p of current) {
    const name = p.categories?.name ?? "Uncategorized";
    categoryCounts[name] = (categoryCounts[name] || 0) + 1;
    if (isLow(p)) categoryShort[name] = (categoryShort[name] || 0) + 1;
  }

  // The typhoon kit comes first, right after All
  const names = categories.map((c) => c.name);
  const chips = [
    { name: "All", count: products.length },
    ...[...names.filter(isEmergencyCategory), ...names.filter((n) => !isEmergencyCategory(n))].map(
      (name) => ({
        name,
        count: categoryCounts[name] || 0,
        emergency: isEmergencyCategory(name),
        short: categoryShort[name] || 0,
      }),
    ),
  ];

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
        title="Stock list"
        count={products.length}
        description={
          local.status === "ready" && local.weather && <WeatherChip weather={local.weather} />
        }
        mascot={
          !empty && (
            <Bitbit
              mood={mood}
              size={56}
              interactive
              tips={tipsFor(mood, counts, rainTip)}
              tipPlacement="bottom-start"
              rainy={wet}
            />
          )
        }
        actions={
          // In the header, not floating: the right edge belongs to the steppers' "+"
          !empty && (
            <Link href={ADD_ITEM_HREF} className={buttonVariants({ size: "sm" })}>
              <Plus aria-hidden="true" />
              Add item
            </Link>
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

          {/* Category chips (the fade hints that they scroll) and the sort */}
          <div className="mb-4 flex items-center gap-2">
            <div className="-ml-4 min-w-0 flex-1 [mask-image:linear-gradient(to_right,transparent,black_1rem,black_calc(100%-1.5rem),transparent)]">
              <CategoryChips
                chips={chips}
                active={activeCategory}
                onChange={setActiveCategory}
                className="pr-6 pl-4"
              />
            </div>
            <SortSelect label="Sort items" value={sort} onChange={setSort} options={SORT_OPTIONS} />
          </div>

          {isEmergencyCategory(activeCategory) && sorted.length > 0 && (
            <KitSummary items={sorted} season={season} />
          )}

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
            <ListGroup>
              {sorted.map((product) => (
                <StockRow
                  key={product.id}
                  product={product}
                  onDecrease={() => setQuantity(product, Math.max(0, product.quantity - 1))}
                  onIncrease={() => setQuantity(product, product.quantity + 1)}
                  onValueClick={() => openAdjust(product)}
                />
              ))}
            </ListGroup>
          )}
        </>
      )}

      {/* Set an exact quantity */}
      {adjusting && (
        <Dialog open={!!adjusting} onOpenChange={() => setAdjusting(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Adjust quantity</DialogTitle>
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
