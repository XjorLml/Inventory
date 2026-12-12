import { Suspense } from "react";
import Link from "next/link";
import {
  ArrowDown,
  CloudRain,
  Package,
  ShoppingCart,
  TriangleAlert,
} from "lucide-react";
import GoogleSignInButton from "@/app/login/GoogleSignInButton";
import PhoneMockup from "@/components/welcome/PhoneMockup";
import Bitbit from "@/components/mascot/Bitbit";
import BitbitMark from "@/components/mascot/BitbitMark";
import Logo from "@/components/brand/Logo";
import RainBackdrop from "@/components/brand/RainBackdrop";
import { getSeason } from "@/lib/season";

// Render per request so the sign-in buttons (which read search params)
// are in the server HTML instead of popping in after hydration, and the
// season note is current.
export const dynamic = "force-dynamic";

export const metadata = {
  title: { absolute: "Pantry · Stock up before the rain" },
  description:
    "Pantry keeps count of what you have at home, warns you when something runs low, and helps you stock up before the rainy season.",
};

const CONTAINER = "mx-auto max-w-6xl px-4 sm:px-6";

// Entrance animation; motion-safe so reduced-motion users get a still page
const ENTER =
  "motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-4 motion-safe:duration-700 motion-safe:fill-mode-backwards";

function seasonNote({ status, weeksUntilStart }) {
  if (status === "during") return "It's rainy season. Is your pantry ready?";
  if (status === "before") {
    return weeksUntilStart <= 1
      ? "Rainy season starts this week"
      : `Rainy season starts in ${weeksUntilStart} weeks`;
  }
  return "Be ready for the next rainy season";
}

function StockPreview() {
  return (
    <div className="flex items-center justify-between rounded-xl bg-muted px-3 py-2">
      <div>
        <p className="text-xs font-medium">Rice</p>
        <p className="text-[11px] font-semibold text-muted-foreground tabular-nums">4 kg</p>
      </div>
      <div className="flex gap-1.5">
        <span className="flex h-6 w-6 items-center justify-center rounded-full border bg-card text-xs font-bold text-foreground/80">
          −
        </span>
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
          +
        </span>
      </div>
    </div>
  );
}

function LowStockPreview() {
  return (
    <div className="flex items-center justify-between rounded-xl border border-warning/30 bg-warning-soft px-3 py-2">
      <div>
        <p className="text-xs font-medium">Sardines</p>
        <p className="text-[11px] font-semibold text-warning tabular-nums">1 can · Low Stock</p>
      </div>
      <span className="rounded-full bg-card px-2 py-0.5 text-[10px] font-medium text-warning tabular-nums">
        Min: 4
      </span>
    </div>
  );
}

function ShoppingPreview() {
  return (
    <div className="flex items-center justify-between rounded-xl bg-muted px-3 py-2">
      <div>
        <p className="text-xs font-medium">Candles</p>
        <p className="text-[11px] text-muted-foreground">Emergency</p>
      </div>
      <span className="rounded-lg bg-primary px-2.5 py-1 text-[11px] font-medium text-primary-foreground">
        Restock
      </span>
    </div>
  );
}

function AssistantPreview() {
  return (
    <div className="flex items-end justify-end gap-2">
      <p className="rounded-2xl rounded-br-sm bg-primary px-3 py-2 text-xs text-primary-foreground">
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
    tile: "bg-primary/10 text-primary",
    Preview: StockPreview,
  },
  {
    Icon: TriangleAlert,
    title: "Low-stock alerts",
    body: "Set a minimum for each item. Anything at or below it is flagged, so you can restock in time.",
    tile: "bg-warning-soft text-warning",
    Preview: LowStockPreview,
  },
  {
    Icon: ShoppingCart,
    title: "Shopping list",
    body: "Items that are running low go on your list. Add what you bought straight from it.",
    tile: "bg-rain-soft text-rain",
    Preview: ShoppingPreview,
  },
  {
    Icon: BitbitMark,
    title: "AI assistant",
    body: "Ask Bitbit what you can cook with what you have, or what you should buy next.",
    tile: "bg-secondary",
    Preview: AssistantPreview,
  },
];

const MOODS = [
  {
    mood: "happy",
    title: "All stocked up",
    body: "Everything is above the minimum you set. Bitbit is happy.",
  },
  {
    mood: "worried",
    title: "Running low",
    body: "Something is at or below its minimum. It's on your shopping list.",
  },
  {
    mood: "sad",
    title: "Ran out",
    body: "Something has hit zero. It goes to the top of your shopping list.",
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
  const season = getSeason();

  return (
    <>
      <main>
        {/* Hero: a rainy night in either theme */}
        <section className="dark relative isolate overflow-hidden bg-background text-foreground">
          <RainBackdrop className="-z-10" />
          <div
            aria-hidden="true"
            className="absolute -top-48 left-1/2 -z-10 h-[30rem] w-[52rem] -translate-x-1/2 rounded-full bg-rain/15 blur-3xl"
          />

          <div className={CONTAINER}>
            {/* Top bar */}
            <div className="flex items-center justify-between py-4">
              <Logo markSize={34} wordmarkClassName="text-[1.625rem]" />
              <Link
                href="/login"
                className="inline-flex min-h-11 items-center rounded-[var(--radius-control)] border border-white/20 px-4 text-sm font-medium transition-colors outline-none hover:bg-white/10 focus-visible:ring-3 focus-visible:ring-ring/60"
              >
                Sign in
              </Link>
            </div>

            <div className="grid items-center gap-16 pt-10 pb-24 md:grid-cols-[1.15fr_1fr] md:gap-10 md:pt-14 md:pb-28">
              {/* Copy */}
              <div className="text-center md:text-left">
                <p
                  className={`${ENTER} inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium text-rain`}
                >
                  <CloudRain size={14} aria-hidden="true" />
                  {seasonNote(season)}
                </p>

                <h1
                  className={`${ENTER} motion-safe:delay-100 mt-6 text-4xl font-bold tracking-tight sm:text-5xl lg:text-[3.5rem] lg:leading-[1.05]`}
                >
                  Stock up before <span className="text-rain">the rain.</span>
                </h1>

                <p
                  className={`${ENTER} motion-safe:delay-200 mx-auto mt-6 max-w-md text-base text-muted-foreground sm:text-lg md:mx-0`}
                >
                  Pantry keeps count of what you have at home, warns you when
                  something runs low, and helps you stock up before the
                  habagat rains.
                </p>

                <div
                  className={`${ENTER} motion-safe:delay-300 mt-8 flex flex-col items-center gap-4 sm:flex-row sm:justify-center md:justify-start`}
                >
                  <Suspense fallback={null}>
                    <GoogleSignInButton
                      label="Get started with Google"
                      className="border-transparent px-6 shadow-overlay"
                    />
                  </Suspense>
                  <a
                    href="#bitbit"
                    className="inline-flex min-h-11 items-center gap-1.5 rounded-lg px-2 text-sm font-medium text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/60"
                  >
                    See how it works
                    <ArrowDown size={16} aria-hidden="true" />
                  </a>
                </div>

                <p className={`${ENTER} motion-safe:delay-300 mt-4 text-xs text-muted-foreground`}>
                  No new password, just your Google account.
                </p>
              </div>

              {/* Product preview, with Bitbit keeping it company */}
              <div className={`${ENTER} motion-safe:delay-300 motion-safe:duration-1000 relative`}>
                <PhoneMockup />
                {/* Peeks over the phone's bottom-left bezel (the phone is centred,
                    260px wide, 290px from sm) without hiding the nav labels */}
                <Bitbit
                  pose="wave"
                  size={104}
                  alt=""
                  priority
                  className="absolute -bottom-12 left-[calc(50%-11.5rem)] sm:left-[calc(50%-12.75rem)]"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Bitbit keeps watch */}
        <section id="bitbit" className="scroll-mt-4 bg-background py-20">
          <div className={CONTAINER}>
            <div className="mx-auto max-w-xl text-center">
              <p className="text-sm font-semibold text-primary">Meet Bitbit</p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
                Bitbit keeps watch
              </h2>
              <p className="mt-3 text-muted-foreground">
                Bitbit the ant checks every item against the minimum you set,
                so you can tell how your pantry is doing at a glance.
              </p>
            </div>

            <ul className="mt-12 grid gap-5 sm:grid-cols-3">
              {MOODS.map(({ mood, title, body }) => (
                <li
                  key={mood}
                  className="flex flex-col items-center rounded-card border bg-card p-6 text-center shadow-card"
                >
                  <Bitbit mood={mood} size="md" alt="" />
                  <h3 className="mt-4 text-lg font-semibold">{title}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{body}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Features */}
        <section className="bg-muted py-20">
          <div className={CONTAINER}>
            <div className="mx-auto max-w-xl text-center">
              <p className="text-sm font-semibold text-primary">Features</p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
                Everything in one place
              </h2>
              <p className="mt-3 text-muted-foreground">
                From the rice bin to the emergency shelf, keep every count up
                to date in a couple of taps.
              </p>
            </div>

            <ul className="mt-12 grid gap-5 md:grid-cols-2">
              {FEATURES.map(({ Icon, title, body, tile, Preview }) => (
                <li
                  key={title}
                  className="flex flex-col gap-4 rounded-card border bg-card p-6 shadow-card transition duration-300 motion-safe:hover:-translate-y-1 hover:shadow-raised"
                >
                  <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${tile}`}>
                    <Icon size={22} aria-hidden="true" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold">{title}</h3>
                    <p className="mt-1 text-sm text-muted-foreground">{body}</p>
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
        <section id="how-it-works" className="bg-background py-20">
          <div className={CONTAINER}>
            <div className="mx-auto max-w-xl text-center">
              <p className="text-sm font-semibold text-primary">How it works</p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
                Three steps to get started
              </h2>
            </div>

            <div className="relative mt-14">
              {/* Dashed line joining the step numbers */}
              <div
                aria-hidden="true"
                className="absolute top-6 right-[16.7%] left-[16.7%] hidden border-t-2 border-dashed border-primary/25 md:block"
              />
              <ol className="relative grid gap-10 md:grid-cols-3 md:gap-8">
                {STEPS.map(({ title, body }, i) => (
                  <li key={title} className="flex flex-col items-center text-center">
                    <span className="flex h-12 w-12 items-center justify-center rounded-full bg-primary font-heading text-lg font-semibold text-primary-foreground ring-8 ring-background">
                      {i + 1}
                    </span>
                    <h3 className="mt-4 text-lg font-semibold">{title}</h3>
                    <p className="mt-1 max-w-64 text-sm text-muted-foreground">{body}</p>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        {/* Final call to action */}
        <section className="bg-background pb-20">
          <div className={CONTAINER}>
            {/* The border keeps the box visible on the dark theme's page */}
            <div className="dark relative isolate overflow-hidden rounded-3xl border border-white/10 bg-background px-6 py-14 text-center text-foreground sm:px-12">
              <RainBackdrop className="-z-10" />
              <div
                aria-hidden="true"
                className="absolute -top-28 left-1/2 -z-10 h-64 w-[36rem] -translate-x-1/2 rounded-full bg-rain/20 blur-3xl"
              />
              <Bitbit pose="umbrella" size="md" alt="" className="mx-auto" />
              <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
                Ready before the first rain?
              </h2>
              <p className="mx-auto mt-3 max-w-md text-muted-foreground">
                Set up your pantry in a few taps and always know what you have
                at home.
              </p>
              <div className="mt-8 flex justify-center">
                <Suspense fallback={null}>
                  <GoogleSignInButton
                    label="Get started with Google"
                    className="border-transparent px-6"
                  />
                </Suspense>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t bg-card">
        <div
          className={`${CONTAINER} flex items-center justify-between py-6 text-sm text-muted-foreground`}
        >
          <Logo markSize={24} wordmarkClassName="text-lg" />
          <p>© {new Date().getFullYear()} Pantry</p>
        </div>
      </footer>
    </>
  );
}
