"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { ArrowUpRight, CloudLightning, CloudRain, Umbrella, X } from "lucide-react";
import Bitbit from "@/components/mascot/Bitbit";
import RainBackdrop from "@/components/brand/RainBackdrop";
import ForecastStrip from "@/components/weather/ForecastStrip";
import { buttonVariants } from "@/components/ui/button";
import { countStock } from "@/lib/mood";
import { getRainReadiness } from "@/lib/emergency";
import { useLocalWeather } from "@/lib/local-weather";
import { getSeason, seasonCountdown, seasonHeadline } from "@/lib/season";
import { WEATHER_CREDIT, alertHeadline, getRainAlert } from "@/lib/weather";
import { cn } from "@/lib/utils";
import { formatCount } from "./PageHeader";

export const PAGASA_URL = "https://www.pagasa.dost.gov.ph/";

// Dismissed topics ("storm,before"), for the rest of the browser session
// (per tab). Per topic, so hiding the season reminder never hides a storm.
export const DISMISS_KEY = "pantry-rain-nudge-dismissed";
const CHANGE_EVENT = "pantry-rain-nudge-change";
let dismissedInMemory = ""; // fallback when sessionStorage is unavailable

function readDismissed() {
  try {
    return window.sessionStorage.getItem(DISMISS_KEY) || dismissedInMemory;
  } catch {
    return dismissedInMemory;
  }
}

function subscribe(onChange) {
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => window.removeEventListener(CHANGE_EVENT, onChange);
}

function dismiss(topic) {
  const topics = new Set(readDismissed().split(",").filter(Boolean)).add(topic);
  dismissedInMemory = [...topics].join(",");
  try {
    window.sessionStorage.setItem(DISMISS_KEY, dismissedInMemory);
  } catch {
    // Private mode and similar: the in-memory list covers this page view
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

/** Tests and the design preview: forget every dismissal. */
export function resetRainyNudge() {
  dismissedInMemory = "";
  try {
    window.sessionStorage.removeItem(DISMISS_KEY);
  } catch {
    // ignore
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

const needs = (n) => (n === 1 ? "needs" : "need");

function KitLine({ kit }) {
  if (kit.total === 0) return null;
  return (
    <p className="mt-1.5 flex items-center gap-1.5 text-sm text-muted-foreground">
      <Umbrella size={14} aria-hidden="true" className="shrink-0 text-rain" />
      {/* One text run, so the flex gap doesn't split the sentence */}
      <span>
        Emergency kit:{" "}
        <span className="font-semibold text-foreground tabular-nums">
          {kit.ready} of {kit.total}
        </span>{" "}
        ready
      </span>
    </p>
  );
}

// How each weather alert is labelled: amber for a storm, blue for rain
const ALERT_STYLES = {
  storm: { label: "Storm alert", Icon: CloudLightning, className: "bg-warning/15 text-warning" },
  raining: { label: "Rain alert", Icon: CloudRain, className: "bg-rain/15 text-rain" },
  "rain-soon": { label: "Rain alert", Icon: Umbrella, className: "bg-rain/15 text-rain" },
};

// What the card says for a weather alert, after the headline
function weatherLine(alert, needed) {
  const count = needed > 0 && `${formatCount(needed, "item")} ${needs(needed)} restocking.`;
  if (alert.kind === "storm") {
    if (!count) return "Your pantry is stocked. Keep your phone charged and a flashlight close.";
    return `${count} ${alert.inHours === 0 ? "Only go out if it's safe." : "Stock up before it arrives."}`;
  }
  return `${count} ${alert.kind === "raining" ? "Stock up between downpours." : "Stock up before the rain."}`;
}

/**
 * The weather alert: what's coming and the next few hours on a rainy-night
 * card, then what it means for the pantry. Open-Meteo is credited at the foot.
 */
function WeatherCard({ alert, weather, needed, kit, link, dismissButton, className }) {
  const storm = alert.kind === "storm";
  const { label, Icon, className: tone } = ALERT_STYLES[alert.kind];

  return (
    <section
      aria-label="Weather alert"
      data-alert={alert.kind}
      className={cn(
        "dark relative isolate mb-5 overflow-hidden rounded-card border border-white/10 bg-card text-foreground shadow-raised",
        storm && "border-warning/40",
        className,
      )}
    >
      <RainBackdrop className="-z-10 opacity-60" />

      <div className="flex items-center gap-3 p-4 pr-12 pb-3">
        <Bitbit pose="umbrella" size={56} alt="" rainy />
        <div className="min-w-0">
          <p
            className={cn(
              "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold",
              tone,
            )}
          >
            <Icon size={14} aria-hidden="true" />
            {label}
          </p>
          <p className="mt-1 font-heading text-lg leading-snug font-semibold">
            {alertHeadline(alert)}
          </p>
        </div>
      </div>

      {weather && <ForecastStrip weather={weather} className="mx-4" />}

      <div className="p-4 pt-3">
        <p className="text-sm text-muted-foreground">{weatherLine(alert, needed)}</p>
        <KitLine kit={kit} />

        {(link || storm) && (
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
            {link}
            {storm && (
              // A pointer to the official source; this card is never the warning itself
              <a
                href={PAGASA_URL}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-9 items-center gap-1 rounded-sm text-sm font-semibold text-rain underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/60"
              >
                PAGASA warnings
                <ArrowUpRight size={16} aria-hidden="true" />
                <span className="sr-only"> (official, opens in a new tab)</span>
              </a>
            )}
          </div>
        )}

        <p className="mt-3 text-xs text-muted-foreground">
          <a
            href={WEATHER_CREDIT.href}
            target="_blank"
            rel="noreferrer"
            className="rounded-sm underline decoration-muted-foreground/50 underline-offset-2 outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/60"
          >
            {WEATHER_CREDIT.label}
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </p>
      </div>

      {dismissButton}
    </section>
  );
}

/**
 * A heads-up about the rain, most urgent first:
 * - Live weather, when it's on in Settings (lib/local-weather): a storm
 *   always shows, with a link to PAGASA's official warnings; rain now or
 *   soon shows when anything needs restocking.
 * - Otherwise the season. Before and during it: shown when anything needs
 *   restocking, with how the emergency kit is doing. In the off season: a
 *   quieter card with an umbrella (the stock list's header already has
 *   Bitbit), shown only when the emergency kit (lib/emergency) is short.
 * Each topic hides for the rest of the session once dismissed.
 *
 * weather overrides the live forecast (tests and the design preview; null
 * for none). The server renders it with no weather and nothing dismissed.
 */
export default function RainyNudge({ products, date, weather, showLink = true, className }) {
  const dismissed = useSyncExternalStore(subscribe, readDismissed, () => "");
  const live = useLocalWeather();
  const forecast = weather === undefined ? live.weather : weather;
  const alert = weather === undefined ? live.alert : getRainAlert(weather);

  const season = getSeason(date);
  const { low, out } = countStock(products);
  const needed = low + out;
  const kit = getRainReadiness(products);

  // A storm is worth saying even when the pantry is full
  const weatherAlert = alert && (alert.kind === "storm" || needed > 0) ? alert : null;
  const topic = weatherAlert?.kind ?? season.status;
  if (dismissed.split(",").includes(topic)) return null;

  const shoppingLink = (className) =>
    showLink &&
    needed > 0 && (
      // Outline, so the screen's one filled button stays its own action ("Add item")
      <Link
        href="/shopping-list"
        className={cn(buttonVariants({ variant: "outline", size: "sm" }), className)}
      >
        See shopping list
      </Link>
    );
  const link = shoppingLink();
  const label = weatherAlert ? "Weather alert" : "Rainy season reminder";
  const dismissButton = (
    <button
      type="button"
      onClick={() => dismiss(topic)}
      aria-label={`Dismiss ${label.toLowerCase()}`}
      className="absolute top-1 right-1 inline-flex size-11 items-center justify-center rounded-full text-muted-foreground transition-colors outline-none hover:bg-foreground/10 hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/60"
    >
      <X size={18} aria-hidden="true" />
    </button>
  );

  if (weatherAlert) {
    // A card-coloured outline button vanishes on this card; lift it a little
    const cardLink = shoppingLink("border-white/20 bg-white/10 hover:bg-white/15");
    return (
      <WeatherCard
        alert={weatherAlert}
        weather={forecast}
        needed={needed}
        kit={kit}
        link={cardLink}
        dismissButton={dismissButton}
        className={className}
      />
    );
  }

  if (season.status === "off") {
    if (kit.short === 0) return null;
    return (
      <section
        aria-label={label}
        data-season="off"
        className={cn(
          "relative mb-5 rounded-card border border-rain/20 bg-rain-soft p-4 pr-12",
          className,
        )}
      >
        <div className="flex items-start gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-card text-rain">
            <Umbrella size={20} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="font-heading text-base leading-snug font-semibold">
              {seasonCountdown(season)}
            </p>
            <p className="mt-0.5 text-sm text-muted-foreground">
              {formatCount(kit.short, "emergency item")} {needs(kit.short)} restocking. Top
              up now, before the rush.
            </p>
            {link && <div className="mt-3">{link}</div>}
          </div>
        </div>
        {dismissButton}
      </section>
    );
  }

  if (needed === 0) return null;

  const during = season.status === "during";

  return (
    <section
      aria-label={label}
      className={cn(
        "dark relative isolate mb-5 overflow-hidden rounded-card border border-white/10 bg-card p-4 pr-12 text-foreground shadow-raised",
        className,
      )}
    >
      <RainBackdrop className="-z-10 opacity-70" />
      <div className="flex items-center gap-3">
        <Bitbit pose={during ? "umbrella" : "worried"} size="sm" alt="" rainy />
        <div className="min-w-0">
          <p className="font-heading text-base leading-snug font-semibold">
            {seasonHeadline(season)}
          </p>
          <p className="mt-0.5 text-sm text-muted-foreground">
            {formatCount(needed, "item")} {needs(needed)} restocking.{" "}
            {during ? "Stock up between downpours." : "Stock up before the rain."}
          </p>
          <KitLine kit={kit} />
          {link && <div className="mt-3">{link}</div>}
        </div>
      </div>
      {dismissButton}
    </section>
  );
}
