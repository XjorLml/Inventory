import { Bot, LayoutDashboard, Settings, ShoppingCart } from "lucide-react";

// Sample data for the preview; mirrors the real stock list (HomeClient)
const CHIPS = [
  ["All", 12],
  ["Pantry", 5],
  ["Dairy", 3],
  ["Cleaning", 4],
];

const ROWS = [
  { name: "Rice", qty: "4 kg" },
  { name: "Eggs", qty: "2 pcs", low: true },
  { name: "Milk", qty: "1 L" },
  { name: "Coffee", qty: "1 bag" },
  { name: "Dish soap", qty: "3 bottles" },
];

const NAV = [
  [LayoutDashboard, "Home"],
  [ShoppingCart, "Shopping"],
  [Bot, "AI"],
  [Settings, "Settings"],
];

export default function PhoneMockup() {
  return (
    <div
      role="img"
      aria-label="Preview of the stock list"
      className="relative mx-auto w-[260px] sm:w-[290px]"
    >
      <div aria-hidden="true">
        {/* Glow behind the phone */}
        <div className="absolute -inset-8 rounded-full bg-green-500/25 blur-3xl" />

        {/* Bezel */}
        <div className="relative rounded-[2.75rem] bg-zinc-800 p-2.5 shadow-2xl shadow-black/50 ring-1 ring-white/15">
          <div className="overflow-hidden rounded-[2.25rem] bg-zinc-100 text-zinc-900">
            {/* Notch */}
            <div className="flex justify-center bg-white pt-2.5 pb-1">
              <div className="h-5 w-20 rounded-full bg-zinc-800" />
            </div>

            {/* App header */}
            <div className="border-b bg-white px-4 pb-2.5 pt-1 text-[13px] font-bold">
              📦 Inventory
            </div>

            <div className="px-3 pt-3 pb-3">
              <div className="mb-2.5 flex items-center justify-between">
                <p className="text-[15px] font-bold">Stock List</p>
                <span className="rounded-full bg-secondary px-2 py-0.5 text-[10px] font-medium text-secondary-foreground">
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
                        ? "bg-green-600 text-white"
                        : "border bg-white text-zinc-500"
                    }`}
                  >
                    {name}
                    <span
                      className={`text-[9px] ${i === 0 ? "text-green-200" : "text-zinc-400"}`}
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
                      low
                        ? "border-red-200 bg-red-50"
                        : "border-transparent bg-white"
                    }`}
                  >
                    <div>
                      <p className="text-[12px] font-medium">{name}</p>
                      <p
                        className={`text-[10px] font-semibold ${low ? "text-red-500" : "text-zinc-400"}`}
                      >
                        {qty}
                        {low && " · Low Stock"}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="flex h-6 w-6 items-center justify-center rounded-full border text-xs font-bold text-zinc-600">
                        −
                      </span>
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-green-600 text-xs font-bold text-white">
                        +
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Bottom nav */}
            <div className="flex justify-around border-t bg-white px-2 pt-2 pb-3">
              {NAV.map(([Icon, label], i) => (
                <span
                  key={label}
                  className={`flex flex-col items-center gap-0.5 text-[9px] font-medium ${
                    i === 0 ? "text-green-600" : "text-zinc-400"
                  }`}
                >
                  <Icon size={15} strokeWidth={i === 0 ? 2.5 : 1.5} />
                  {label}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Floating cards: on the phone's corners on smaller screens; beside
            the rows they refer to on wide screens, overlapping only the bezel */}
        <div className="absolute -top-7 -left-4 flex items-center gap-2 whitespace-nowrap rounded-xl bg-white px-3 py-2 text-[11px] font-medium text-zinc-800 shadow-xl shadow-black/20 motion-safe:animate-float xl:top-[14rem] xl:left-auto xl:right-[calc(100%-1.25rem)]">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75 motion-safe:animate-ping" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-red-500" />
          </span>
          Eggs are running low
        </div>

        <div className="absolute -right-4 -bottom-6 flex items-center gap-2 whitespace-nowrap rounded-xl bg-white px-3 py-2 text-[11px] font-medium text-zinc-800 shadow-xl shadow-black/20 motion-safe:animate-float motion-safe:[animation-delay:-3s] xl:bottom-28 xl:right-auto xl:left-[calc(100%-1.25rem)]">
          <span className="flex h-5 w-5 items-center justify-center rounded-md bg-violet-100 text-violet-600">
            <Bot size={12} />
          </span>
          What can I cook tonight?
        </div>
      </div>
    </div>
  );
}
