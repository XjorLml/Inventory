"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { Umbrella, X } from "lucide-react";
import Bitbit from "@/components/mascot/Bitbit";
import RainBackdrop from "@/components/brand/RainBackdrop";
import { buttonVariants } from "@/components/ui/button";
import { countStock } from "@/lib/mood";
import { getRainReadiness } from "@/lib/emergency";
import { getSeason, seasonCountdown, seasonHeadline } from "@/lib/season";
import { cn } from "@/lib/utils";
import { formatCount } from "./PageHeader";

// Dismissed for the rest of the browser session (per tab)
export const DISMISS_KEY = "pantry-rain-nudge-dismissed";
const CHANGE_EVENT = "pantry-rain-nudge-change";
let dismissedInMemory = false; // fallback when sessionStorage is unavailable

function readDismissed() {
  if (dismissedInMemory) return true;
  try {
    return window.sessionStorage.getItem(DISMISS_KEY) === "1";
  } catch {
    return false;
  }
}

function subscribe(onChange) {
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => window.removeEventListener(CHANGE_EVENT, onChange);
}

function dismiss() {
  dismissedInMemory = true;
  try {
    window.sessionStorage.setItem(DISMISS_KEY, "1");
  } catch {
    // Private mode and similar: the in-memory flag covers this page view
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

/** Tests and the design preview: forget a dismissal. */
export function resetRainyNudge() {
  dismissedInMemory = false;
  try {
    window.sessionStorage.removeItem(DISMISS_KEY);
  } catch {
    // ignore
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

const needs = (n) => (n === 1 ? "needs" : "need");

/**
 * A heads-up about the rainy season.
 * - Before and during the season: shown when anything needs restocking, on
 *   a rainy-night card, with how the emergency kit is doing.
 * - In the off season: a quieter card with an umbrella (the stock list's
 *   header already has Bitbit), shown only when something in the emergency
 *   kit (see lib/emergency) needs restocking.
 * Hidden otherwise, and for the rest of the session once dismissed.
 *
 * The server renders it as not dismissed; a dismissal (sessionStorage) is
 * applied on the client.
 */
export default function RainyNudge({ products, date, showLink = true, className }) {
  const dismissed = useSyncExternalStore(subscribe, readDismissed, () => false);

  const season = getSeason(date);
  const { low, out } = countStock(products);
  const needed = low + out;
  const kit = getRainReadiness(products);

  if (dismissed) return null;

  const link = showLink && (
    // Outline, so the screen's one filled button stays its own action ("Add item")
    <Link
      href="/shopping-list"
      className={cn(buttonVariants({ variant: "outline", size: "sm" }), "mt-3")}
    >
      See shopping list
    </Link>
  );
  const dismissButton = (
    <button
      type="button"
      onClick={dismiss}
      aria-label="Dismiss rainy season reminder"
      className="absolute top-1 right-1 inline-flex size-11 items-center justify-center rounded-full text-muted-foreground transition-colors outline-none hover:bg-foreground/10 hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/60"
    >
      <X size={18} aria-hidden="true" />
    </button>
  );

  if (season.status === "off") {
    if (kit.short === 0) return null;
    return (
      <section
        aria-label="Rainy season reminder"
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

  if (needed === 0) return null;

  const during = season.status === "during";
  const count = `${formatCount(needed, "item")} ${needs(needed)} restocking.`;

  return (
    <section
      aria-label="Rainy season reminder"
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
            {count} {during ? "Stock up between downpours." : "Stock up before the rain."}
          </p>
          {kit.total > 0 && (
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
          )}
          {link}
        </div>
      </div>
      {dismissButton}
    </section>
  );
}
