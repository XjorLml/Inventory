import { Suspense } from "react";
import { Package, TriangleAlert, ShoppingCart, Bot } from "lucide-react";
import GoogleSignInButton from "@/app/login/GoogleSignInButton";

// Render per request so the sign-in button (which reads search params)
// is in the server HTML instead of popping in after hydration.
export const dynamic = "force-dynamic";

const FEATURES = [
  {
    Icon: Package,
    title: "Stock list",
    body: "See every item and how many you have, grouped by category. Tap − or + to update a count.",
  },
  {
    Icon: TriangleAlert,
    title: "Low-stock alerts",
    body: "Set a minimum for each item. Anything at or below it is flagged in red.",
  },
  {
    Icon: ShoppingCart,
    title: "Shopping list",
    body: "Items that are running low go on your list. Add what you bought straight from it.",
  },
  {
    Icon: Bot,
    title: "AI assistant",
    body: "Ask what you can cook with what you have, or what you should buy next.",
  },
];

export default function WelcomePage() {
  return (
    <div className="flex flex-col gap-8">
      {/* Hero */}
      <section className="text-center pt-6 space-y-4">
        <div className="mx-auto w-14 h-14 rounded-2xl bg-green-600 text-white flex items-center justify-center">
          <Package size={28} />
        </div>
        <div className="space-y-2">
          <h2 className="text-2xl font-bold">Know what you have at home</h2>
          <p className="text-zinc-500 text-sm max-w-xs mx-auto">
            Track your stock, see what&apos;s running low, and always know
            what to buy.
          </p>
        </div>
        <div className="flex justify-center">
          <Suspense fallback={null}>
            <GoogleSignInButton />
          </Suspense>
        </div>
      </section>

      {/* Features */}
      <section className="space-y-3">
        <h3 className="text-sm font-semibold text-zinc-500">
          What you can do
        </h3>
        <ul className="flex flex-col gap-2">
          {FEATURES.map(({ Icon, title, body }) => (
            <li
              key={title}
              className="bg-white rounded-xl px-4 py-3 flex items-start gap-3"
            >
              <div className="w-9 h-9 rounded-lg bg-green-50 text-green-600 flex items-center justify-center shrink-0">
                <Icon size={18} />
              </div>
              <div>
                <h4 className="font-medium text-sm">{title}</h4>
                <p className="text-xs text-zinc-500 mt-0.5">{body}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* Closing call to action */}
      <section className="text-center space-y-3 pb-4">
        <p className="text-sm text-zinc-500">
          Sign in with your Google account to get started.
        </p>
        <div className="flex justify-center">
          <Suspense fallback={null}>
            <GoogleSignInButton />
          </Suspense>
        </div>
      </section>
    </div>
  );
}
