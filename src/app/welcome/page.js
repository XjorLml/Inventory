import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowDown,
  Bot,
  Package,
  ShoppingCart,
  TriangleAlert,
} from "lucide-react";
import GoogleSignInButton from "@/app/login/GoogleSignInButton";
import PhoneMockup from "@/components/welcome/PhoneMockup";

// Render per request so the sign-in buttons (which read search params)
// are in the server HTML instead of popping in after hydration.
export const dynamic = "force-dynamic";

const CONTAINER = "mx-auto max-w-6xl px-4 sm:px-6";

// Entrance animation; motion-safe so reduced-motion users get a still page
const ENTER =
  "motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-4 motion-safe:duration-700 motion-safe:fill-mode-backwards";

const NAVY = "bg-[#0f172a]"; // matches the logo and theme colour

function StockPreview() {
  return (
    <div className="flex items-center justify-between rounded-lg bg-zinc-50 px-3 py-2">
      <div>
        <p className="text-xs font-medium">Rice</p>
        <p className="text-[11px] font-semibold text-zinc-400">4 kg</p>
      </div>
      <div className="flex gap-1.5">
        <span className="flex h-6 w-6 items-center justify-center rounded-full border bg-white text-xs font-bold text-zinc-600">
          −
        </span>
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-green-600 text-xs font-bold text-white">
          +
        </span>
      </div>
    </div>
  );
}

function LowStockPreview() {
  return (
    <div className="flex items-center justify-between rounded-lg border border-red-200 bg-red-50 px-3 py-2">
      <div>
        <p className="text-xs font-medium">Eggs</p>
        <p className="text-[11px] font-semibold text-red-500">
          2 pcs · Low Stock
        </p>
      </div>
      <span className="rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-medium text-red-600">
        Min: 6
      </span>
    </div>
  );
}

function ShoppingPreview() {
  return (
    <div className="flex items-center justify-between rounded-lg bg-zinc-50 px-3 py-2">
      <div>
        <p className="text-xs font-medium">Milk</p>
        <p className="text-[11px] text-zinc-400">Dairy</p>
      </div>
      <span className="rounded-md bg-sky-600 px-2.5 py-1 text-[11px] font-medium text-white">
        Restock
      </span>
    </div>
  );
}

function AssistantPreview() {
  return (
    <div className="flex justify-end">
      <p className="rounded-2xl rounded-br-sm bg-violet-600 px-3 py-2 text-xs text-white">
        What can I cook with what I have?
      </p>
    </div>
  );
}

const FEATURES = [
  {
    Icon: Package,
    title: "Stock list",
    body: "See every item and how many you have, grouped by category. Tap − or + to update a count.",
    tile: "bg-green-100 text-green-700",
    Preview: StockPreview,
  },
  {
    Icon: TriangleAlert,
    title: "Low-stock alerts",
    body: "Set a minimum for each item. Anything at or below it is flagged in red.",
    tile: "bg-red-100 text-red-600",
    Preview: LowStockPreview,
  },
  {
    Icon: ShoppingCart,
    title: "Shopping list",
    body: "Items that are running low go on your list. Add what you bought straight from it.",
    tile: "bg-sky-100 text-sky-700",
    Preview: ShoppingPreview,
  },
  {
    Icon: Bot,
    title: "AI assistant",
    body: "Ask what you can cook with what you have, or what you should buy next.",
    tile: "bg-violet-100 text-violet-700",
    Preview: AssistantPreview,
  },
];

const STEPS = [
  {
    title: "Sign in with Google",
    body: "One tap with the Google account you already have.",
  },
  {
    title: "Add your items",
    body: "Give each item a unit, a category and the minimum you want to keep.",
  },
  {
    title: "Update as you go",
    body: "Tap − when you use something, and restock from your shopping list.",
  },
];

export default function WelcomePage() {
  return (
    <>
      <main>
        {/* Hero */}
        <section className={`relative overflow-hidden ${NAVY} text-white`}>
          {/* Dot grid, fading out towards the bottom */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[radial-gradient(rgb(255_255_255/0.08)_1px,transparent_1px)] [background-size:24px_24px] [mask-image:linear-gradient(to_bottom,black,transparent)]"
          />
          {/* Green glow */}
          <div
            aria-hidden="true"
            className="absolute -top-48 left-1/2 h-[30rem] w-[52rem] -translate-x-1/2 rounded-full bg-green-500/20 blur-3xl"
          />

          <div className={`relative ${CONTAINER}`}>
            {/* Top bar */}
            <div className="flex items-center justify-between py-5">
              <div className="flex items-center gap-2.5">
                <Image
                  src="/icons/icon.svg"
                  alt=""
                  width={36}
                  height={36}
                  priority
                  className="rounded-lg ring-1 ring-white/15"
                />
                <span className="text-lg font-bold">Inventory</span>
              </div>
              <Link
                href="/login"
                className="rounded-lg border border-white/20 px-4 py-2 text-sm font-medium transition-colors hover:bg-white/10"
              >
                Sign in
              </Link>
            </div>

            <div className="grid items-center gap-16 pt-10 pb-24 md:grid-cols-[1.15fr_1fr] md:gap-10 md:pt-16 md:pb-28">
              {/* Copy */}
              <div className="text-center md:text-left">
                <p
                  className={`${ENTER} inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium text-green-300`}
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-green-400" />
                  Home inventory, made simple
                </p>

                <h1
                  className={`${ENTER} motion-safe:delay-100 mt-6 text-4xl font-bold tracking-tight text-balance sm:text-5xl lg:text-[3.25rem] lg:leading-[1.1]`}
                >
                  Know what you have.{" "}
                  <span className="block bg-linear-to-r from-green-400 to-emerald-300 bg-clip-text pb-1 text-transparent">
                    Never run out.
                  </span>
                </h1>

                <p
                  className={`${ENTER} motion-safe:delay-200 mx-auto mt-6 max-w-md text-base text-pretty text-zinc-300 sm:text-lg md:mx-0`}
                >
                  Track everything you keep at home, see what&apos;s running
                  low at a glance, and always know what to buy.
                </p>

                <div
                  className={`${ENTER} motion-safe:delay-300 mt-8 flex flex-col items-center gap-4 sm:flex-row sm:justify-center md:justify-start`}
                >
                  <Suspense fallback={null}>
                    <GoogleSignInButton
                      label="Get started with Google"
                      className="border-transparent px-6 py-3.5 shadow-lg shadow-green-500/20"
                    />
                  </Suspense>
                  <a
                    href="#how-it-works"
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-zinc-300 transition-colors hover:text-white"
                  >
                    See how it works
                    <ArrowDown size={16} />
                  </a>
                </div>

                <p
                  className={`${ENTER} motion-safe:delay-300 mt-4 text-xs text-zinc-400`}
                >
                  No new password, just your Google account.
                </p>
              </div>

              {/* Product preview */}
              <div
                className={`${ENTER} motion-safe:delay-300 motion-safe:duration-1000`}
              >
                <PhoneMockup />
              </div>
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="bg-zinc-100 py-20">
          <div className={CONTAINER}>
            <div className="mx-auto max-w-xl text-center">
              <p className="text-sm font-semibold text-green-600">Features</p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
                Everything in one place
              </h2>
              <p className="mt-3 text-zinc-500">
                From the pantry to the cleaning cupboard, keep every count up
                to date in a couple of taps.
              </p>
            </div>

            <ul className="mt-12 grid gap-5 md:grid-cols-2">
              {FEATURES.map(({ Icon, title, body, tile, Preview }) => (
                <li
                  key={title}
                  className="flex flex-col gap-4 rounded-2xl bg-white p-6 ring-1 ring-zinc-200/70 transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-zinc-300/40"
                >
                  <div
                    className={`flex h-11 w-11 items-center justify-center rounded-xl ${tile}`}
                  >
                    <Icon size={22} />
                  </div>
                  <div>
                    <h3 className="font-semibold">{title}</h3>
                    <p className="mt-1 text-sm text-zinc-500">{body}</p>
                  </div>
                  <div className="mt-auto" aria-hidden="true">
                    <Preview />
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* How it works */}
        <section id="how-it-works" className="bg-white py-20">
          <div className={CONTAINER}>
            <div className="mx-auto max-w-xl text-center">
              <p className="text-sm font-semibold text-green-600">
                How it works
              </p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
                Three steps to get started
              </h2>
            </div>

            <div className="relative mt-14">
              {/* Dashed line joining the step numbers */}
              <div
                aria-hidden="true"
                className="absolute top-6 right-[16.7%] left-[16.7%] hidden border-t-2 border-dashed border-green-200 md:block"
              />
              <ol className="relative grid gap-10 md:grid-cols-3 md:gap-8">
                {STEPS.map(({ title, body }, i) => (
                  <li
                    key={title}
                    className="flex flex-col items-center text-center"
                  >
                    <span className="flex h-12 w-12 items-center justify-center rounded-full bg-green-600 text-lg font-bold text-white ring-8 ring-white">
                      {i + 1}
                    </span>
                    <h3 className="mt-4 font-semibold">{title}</h3>
                    <p className="mt-1 max-w-64 text-sm text-zinc-500">
                      {body}
                    </p>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        {/* Final call to action */}
        <section className="bg-white pb-20">
          <div className={CONTAINER}>
            <div
              className={`relative overflow-hidden rounded-3xl ${NAVY} px-6 py-14 text-center sm:px-12`}
            >
              <div
                aria-hidden="true"
                className="absolute -top-28 left-1/2 h-64 w-[36rem] -translate-x-1/2 rounded-full bg-green-500/30 blur-3xl"
              />
              <div className="relative">
                <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
                  Ready to get organized?
                </h2>
                <p className="mx-auto mt-3 max-w-md text-zinc-300">
                  Set up your inventory in a few taps and always know what you
                  have at home.
                </p>
                <div className="mt-8 flex justify-center">
                  <Suspense fallback={null}>
                    <GoogleSignInButton
                      label="Get started with Google"
                      className="border-transparent px-6 py-3.5"
                    />
                  </Suspense>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t bg-white">
        <div
          className={`${CONTAINER} flex items-center justify-between py-6 text-sm text-zinc-500`}
        >
          <div className="flex items-center gap-2">
            <Image
              src="/icons/icon.svg"
              alt=""
              width={24}
              height={24}
              className="rounded-md"
            />
            <span className="font-medium text-zinc-700">Inventory</span>
          </div>
          <p>© {new Date().getFullYear()} Inventory</p>
        </div>
      </footer>
    </>
  );
}
