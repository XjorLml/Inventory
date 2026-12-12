"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { Umbrella, X } from "lucide-react";
import Bitbit from "@/components/mascot/Bitbit";
import RainBackdrop from "@/components/brand/RainBackdrop";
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

function ExternalLink({ href, children, className }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className={cn(
        "rounded-sm underline underline-offset-2 outline-none focus-visible:ring-3 focus-visible:ring-ring/60",
        className,
      )}
    >
      {children}
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}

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
  const alert = weather === undefined ? live.alert : getRainAlert(weather);

  const season = getSeason(date);
  const { low, out } = countStock(products);
  const needed = low + out;
  const kit = getRainReadiness(products);

  // A storm is worth saying even when the pantry is full
  const weatherAlert = alert && (alert.kind === "storm" || needed > 0) ? alert : null;
  const topic = weatherAlert?.kind ?? season.status;
  if (dismissed.split(",").includes(topic)) return null;

  const link = showLink && needed > 0 && (
    // Outline, so the screen's one filled button stays its own action ("Add item")
    <Link
      href="/shopping-list"
      className={cn(buttonVariants({ variant: "outline", size: "sm" }), "mt-3")}
    >
      See shopping list
    </Link>
  );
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

  if (!weatherAlert && season.status === "off") {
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
            {link}
          </div>
        </div>
        {dismissButton}
      </section>
    );
  }

  if (!weatherAlert && needed === 0) return null;

  const during = season.status === "during";
  const storm = weatherAlert?.kind === "storm";
  const headline = weatherAlert ? alertHeadline(weatherAlert) : seasonHeadline(season);
  const line = weatherAlert
    ? weatherLine(weatherAlert, needed)
    : `${formatCount(needed, "item")} ${needs(needed)} restocking. ${
        during ? "Stock up between downpours." : "Stock up before the rain."
      }`;
  const pose = weatherAlert || during ? "umbrella" : "worried";

  return (
    <section
      aria-label={label}
      data-alert={weatherAlert?.kind}
      className={cn(
        "dark relative isolate mb-5 overflow-hidden rounded-card border border-white/10 bg-card p-4 pr-12 text-foreground shadow-raised",
        className,
      )}
    >
      <RainBackdrop className="-z-10 opacity-70" />
      <div className="flex items-center gap-3">
        <Bitbit pose={pose} size="sm" alt="" rainy />
        <div className="min-w-0">
          <p className="font-heading text-base leading-snug font-semibold">{headline}</p>
          <p className="mt-0.5 text-sm text-muted-foreground">{line}</p>
          <KitLine kit={kit} />
          {storm && (
            <p className="mt-1.5 text-sm">
              <ExternalLink href={PAGASA_URL} className="font-medium text-rain">
                Check PAGASA for official warnings
              </ExternalLink>
            </p>
          )}
          {link}
          {weatherAlert && (
            <p className="mt-2 text-xs text-muted-foreground">
              <ExternalLink href={WEATHER_CREDIT.href}>{WEATHER_CREDIT.label}</ExternalLink>
            </p>
          )}
        </div>
      </div>
      {dismissButton}
    </section>
  );
}
