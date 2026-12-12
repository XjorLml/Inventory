import { Bot, LayoutDashboard, Settings, ShoppingCart } from "lucide-react";
import Logo from "@/components/brand/Logo";
import BitbitMark from "@/components/mascot/BitbitMark";

// Sample data for the preview; mirrors the real stock list (HomeClient)
const CHIPS = [
  ["All", 12],
  ["Grains", 4],
  ["Canned", 3],
  ["Emergency", 5],
];

const ROWS = [
  { name: "Rice", qty: "4 kg" },
  { name: "Sardines", qty: "1 can", low: true },
  { name: "Cooking oil", qty: "2 bottles" },
  { name: "Candles", qty: "6 pcs" },
  { name: "Instant noodles", qty: "8 packs" },
];

const NAV = [
  [LayoutDashboard, "Home"],
  [ShoppingCart, "Shopping"],
  [Bot, "AI"],
  [Settings, "Settings"],
];

// Floating notes sit on a light card even over the dark hero
const NOTE =
  "light absolute flex items-center gap-2 whitespace-nowrap rounded-xl bg-card px-3 py-2 text-[11px] font-medium text-foreground shadow-overlay motion-safe:animate-float";

export default function PhoneMockup() {
  return (
    <div
      role="img"
      aria-label="Preview of the stock list"
      className="relative mx-auto w-[260px] sm:w-[290px]"
    >
      <div aria-hidden="true">
        {/* Glow behind the phone */}
        <div className="absolute -inset-8 rounded-full bg-brand/20 blur-3xl" />

        {/* Bezel */}
        <div className="relative rounded-[2.75rem] bg-popover p-2.5 shadow-2xl shadow-black/50 ring-1 ring-white/15">
          {/* Screen: always the light theme, so it stands out on the dark hero */}
          <div className="light overflow-hidden rounded-[2.25rem] bg-background text-foreground">
            {/* Notch */}
            <div className="flex justify-center bg-card pt-2.5 pb-1">
              <div className="h-5 w-20 rounded-full bg-foreground/90" />
            </div>

            {/* App header */}
            <div className="border-b bg-card px-3.5 pt-1 pb-2">
              <Logo markSize={18} wordmarkClassName="text-[15px]" className="gap-1" />
            </div>

            <div className="px-3 pt-3 pb-3">
              <div className="mb-2.5 flex items-center justify-between">
                <p className="font-heading text-[15px] font-semibold">Stock List</p>
                <span className="rounded-full bg-secondary px-2 py-0.5 text-[10px] font-medium text-secondary-foreground tabular-nums">
                  12 items
                </span>
              </div>

              {/* Category chips */}
              <div className="mb-3 flex gap-1.5 overflow-hidden">
                {CHIPS.map(([name, count], i) => (
                  <span
                    key={name}
                    className={`flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-medium ${
                      i === 0
                        ? "bg-primary text-primary-foreground"
                        : "border bg-card text-muted-foreground"
                    }`}
                  >
                    {name}
                    <span
                      className={`text-[9px] tabular-nums ${i === 0 ? "text-primary-foreground/70" : "text-muted-foreground"}`}
                    >
                      {count}
                    </span>
                  </span>
                ))}
              </div>

              {/* Product rows */}
              <div className="flex flex-col gap-1.5">
                {ROWS.map(({ name, qty, low }) => (
                  <div
                    key={name}
                    className={`flex items-center justify-between rounded-xl border px-3 py-2 ${
                      low ? "border-warning/30 bg-warning-soft" : "border-transparent bg-card"
                    }`}
                  >
                    <div>
                      <p className="text-[12px] font-medium">{name}</p>
                      <p
                        className={`text-[10px] font-semibold tabular-nums ${low ? "text-warning" : "text-muted-foreground"}`}
                      >
                        {qty}
                        {low && " · Low Stock"}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="flex h-6 w-6 items-center justify-center rounded-full border text-xs font-bold text-foreground/80">
                        −
                      </span>
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                        +
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Bottom nav */}
            <div className="flex justify-around border-t bg-card px-2 pt-2 pb-3">
              {NAV.map(([Icon, label], i) => (
                <span
                  key={label}
                  className={`flex flex-col items-center gap-0.5 text-[9px] ${
                    i === 0 ? "font-semibold text-primary" : "font-medium text-muted-foreground"
                  }`}
                >
                  <Icon size={15} strokeWidth={i === 0 ? 2.5 : 2} />
                  {label}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Floating notes: on the phone's corners on smaller screens; beside
            the rows they refer to on wide screens, overlapping only the bezel */}
        <div
          className={`${NOTE} -top-7 -left-4 xl:top-[14rem] xl:left-auto xl:right-[calc(100%-1.25rem)]`}
        >
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full rounded-full bg-warning opacity-75 motion-safe:animate-ping" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-warning" />
          </span>
          Sardines are running low
        </div>

        <div
          className={`${NOTE} -right-4 -bottom-6 motion-safe:[animation-delay:-3s] xl:bottom-28 xl:right-auto xl:left-[calc(100%-1.25rem)]`}
        >
          <BitbitMark size={18} />
          What can I cook tonight?
        </div>
      </div>
    </div>
  );
}
