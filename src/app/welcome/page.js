import { Suspense } from "react";
import { ArrowDown, Bot, CloudRain, ShoppingCart, TriangleAlert, Umbrella } from "lucide-react";
import GoogleSignInButton from "@/app/login/GoogleSignInButton";
import PhoneMockup from "@/components/welcome/PhoneMockup";
import ScrollLink from "@/components/welcome/ScrollLink";
import ThemeMenu from "@/components/theme/ThemeMenu";
import Bitbit from "@/components/mascot/Bitbit";
import Logo from "@/components/brand/Logo";
import RainBackdrop from "@/components/brand/RainBackdrop";
import ListGroup from "@/components/patterns/ListGroup";
import StockRow from "@/components/stock/StockRow";
import { getSeason, seasonHeadline } from "@/lib/season";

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

// A line about the season, only when it's close or here
function seasonNote(season) {
  if (season.status === "during") return `${seasonHeadline(season)}. Is your pantry ready?`;
  if (season.status === "before") return `${seasonHeadline(season)}.`;
  return null;
}

const kitItem = (id, name, quantity, min, unit) => ({
  id,
  name,
  quantity,
  low_stock_threshold: min,
  units: { name: unit },
});

// A sample typhoon kit, shown with the stock list's own rows
const KIT = [
  kitItem("water", "Bottled water", 18, 12, "bottles"),
  kitItem("canned", "Canned goods", 3, 6, "cans"),
  kitItem("candles", "Candles", 0, 6, "pcs"),
  kitItem("batteries", "Batteries (AA)", 12, 8, "pcs"),
  kitItem("flashlight", "Flashlight", 2, 1, "pcs"),
  kitItem("noodles", "Instant noodles", 12, 10, "packs"),
  kitItem("matches", "Matches", 4, 2, "boxes"),
];

const POINTS = [
  {
    Icon: TriangleAlert,
    title: "Flagged before it runs out",
    body: "Anything at or below its minimum is tagged Low stock or Out of stock.",
  },
  {
    Icon: ShoppingCart,
    title: "Straight onto your shopping list",
    body: "Low and out items are listed for you. Add what you bought right from there.",
  },
  {
    Icon: CloudRain,
    title: "A heads-up before June",
    body: "From eight weeks before the habagat, Bitbit tells you what's still short.",
  },
  {
    Icon: Bot,
    title: "Ask Bitbit",
    body: "What can I cook with what's left? What should I buy? Bitbit answers from your own stock.",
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

export default function WelcomePage() {
  const season = getSeason();
  const note = seasonNote(season);
  const ready = KIT.filter((p) => p.quantity > p.low_stock_threshold).length;

  return (
    <>
      <main>
        {/* Hero: a rainy night in either theme */}
        <section className="dark relative isolate overflow-hidden bg-background text-foreground">
          <RainBackdrop className="-z-10" />

          <div className={CONTAINER}>
            {/* Top bar */}
            <div className="flex items-center justify-between gap-3 py-4">
              <Logo markSize={34} wordmarkClassName="text-[1.625rem]" />
              <div className="flex items-center gap-2">
                <ThemeMenu className="border-white/20 hover:bg-white/10" />
                {/* Google is the only way in, so this goes straight there.
                    It just says "Sign in"; screen readers also hear where it goes. */}
                <Suspense fallback={null}>
                  <GoogleSignInButton
                    variant="outline"
                    label={
                      <>
                        Sign in
                        <span className="sr-only"> with Google</span>
                      </>
                    }
                    className="border-white/20 hover:bg-white/10"
                  />
                </Suspense>
              </div>
            </div>

            <div className="grid items-center gap-16 pt-10 pb-24 md:grid-cols-[1.15fr_1fr] md:gap-10 md:pt-14 md:pb-28">
              {/* Copy */}
              <div className="text-center md:text-left">
                <h1
                  className={`${ENTER} text-4xl font-bold tracking-tight sm:text-5xl lg:text-[3.5rem] lg:leading-[1.05]`}
                >
                  Stock up before the rain.
                </h1>

                <p
                  className={`${ENTER} motion-safe:delay-100 mx-auto mt-6 max-w-md text-base text-muted-foreground sm:text-lg md:mx-0`}
                >
                  Pantry keeps count of what you have at home, warns you when
                  something runs low, and helps you stock up before the
                  habagat rains.
                </p>

                {note && (
                  <p
                    className={`${ENTER} motion-safe:delay-200 mt-4 flex items-center justify-center gap-2 text-sm font-medium text-rain md:justify-start`}
                  >
                    <CloudRain size={16} aria-hidden="true" />
                    {note}
                  </p>
                )}

                <div
                  className={`${ENTER} motion-safe:delay-300 mt-8 flex flex-col items-center gap-4 sm:flex-row sm:justify-center md:justify-start`}
                >
                  <Suspense fallback={null}>
                    <GoogleSignInButton
                      label="Get started with Google"
                      className="border-transparent px-6 shadow-overlay"
                    />
                  </Suspense>
                  {/* Glides down to the kit; the arrow dips on hover to say so */}
                  <ScrollLink
                    href="#kit"
                    className="group inline-flex min-h-11 items-center gap-1.5 rounded-lg px-2 text-sm font-medium text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/60"
                  >
                    See how it works
                    <ArrowDown
                      size={16}
                      aria-hidden="true"
                      className="motion-safe:transition-transform motion-safe:duration-200 motion-safe:group-hover:translate-y-0.5"
                    />
                  </ScrollLink>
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

        {/* The typhoon kit: the product, shown with its own rows */}
        {/* tabIndex -1: "See how it works" moves focus here */}
        <section id="kit" tabIndex={-1} className="scroll-mt-4 bg-background py-20 outline-none sm:py-24">
          <div className={`${CONTAINER} grid gap-12 md:grid-cols-2 md:items-center md:gap-16`}>
            <div>
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
                Your typhoon kit, counted
              </h2>
              <p className="mt-4 text-muted-foreground sm:text-lg">
                Put the things you&apos;d need through a brownout or a flooded week
                into Pantry, and give each one a minimum. Bitbit checks them every
                time you open the app.
              </p>
              <ul className="mt-8 flex flex-col gap-5">
                {POINTS.map(({ Icon, title, body }) => (
                  <li key={title} className="flex gap-3">
                    <Icon size={22} aria-hidden="true" className="mt-0.5 shrink-0 text-primary" />
                    <div>
                      <h3 className="font-semibold">{title}</h3>
                      <p className="mt-0.5 text-sm text-muted-foreground">{body}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <figure>
              <figcaption className="mb-3 flex items-center justify-between gap-3">
                <span className="flex items-center gap-2 font-heading text-lg font-semibold">
                  <Umbrella size={20} aria-hidden="true" className="text-rain" />
                  Emergency
                </span>
                <span className="text-sm text-muted-foreground tabular-nums">
                  {ready} of {KIT.length} ready
                </span>
                <span className="sr-only">An example kit: canned goods are low and candles are out.</span>
              </figcaption>
              <div inert aria-hidden="true">
                <ListGroup className="shadow-card">
                  {KIT.map((product) => (
                    <StockRow key={product.id} product={product} />
                  ))}
                </ListGroup>
              </div>
            </figure>
          </div>
        </section>

        {/* Bitbit keeps watch */}
        <section id="bitbit" className="scroll-mt-4 border-t bg-background py-20">
          <div className={CONTAINER}>
            <div className="max-w-xl">
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Bitbit keeps watch</h2>
              <p className="mt-3 text-muted-foreground">
                Bitbit the ant checks every item against the minimum you set, so one
                look tells you how your pantry is doing.
              </p>
            </div>

            <ul className="mt-10 grid gap-8 sm:grid-cols-3">
              {MOODS.map(({ mood, title, body }) => (
                <li key={mood} className="flex items-center gap-4 sm:flex-col sm:items-start">
                  <Bitbit mood={mood} size={96} alt="" className="shrink-0" />
                  <div>
                    <h3 className="text-lg font-semibold">{title}</h3>
                    <p className="mt-1 text-sm text-muted-foreground">{body}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Closing call to action */}
        <section className="border-t bg-background py-20">
          <div className={`${CONTAINER} flex flex-col items-center text-center`}>
            <Bitbit pose="umbrella" size="md" alt="" />
            <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
              Ready before the first rain?
            </h2>
            <p className="mx-auto mt-3 max-w-md text-muted-foreground">
              Sign in, add what you keep at home, and let Bitbit keep count.
            </p>
            <div className="mt-8">
              <Suspense fallback={null}>
                <GoogleSignInButton label="Get started with Google" className="px-6" />
              </Suspense>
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
