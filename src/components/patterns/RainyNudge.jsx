"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { X } from "lucide-react";
import Bitbit from "@/components/mascot/Bitbit";
import RainBackdrop from "@/components/brand/RainBackdrop";
import { buttonVariants } from "@/components/ui/button";
import { countStock } from "@/lib/mood";
import { getSeason, seasonHeadline } from "@/lib/season";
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

/**
 * A heads-up before and during the rainy season, shown only when something
 * needs restocking. Hidden in the off season, when everything is stocked,
 * and after it's dismissed.
 *
 * The server renders it as not dismissed; a dismissal (sessionStorage) is
 * applied on the client.
 */
export default function RainyNudge({ products, date, showLink = true, className }) {
  const dismissed = useSyncExternalStore(subscribe, readDismissed, () => false);

  const season = getSeason(date);
  const { low, out } = countStock(products);
  const needed = low + out;

  if (dismissed || season.status === "off" || needed === 0) return null;

  const during = season.status === "during";
  const count = `${formatCount(needed, "item")} ${needed === 1 ? "needs" : "need"} restocking.`;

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
          {showLink && (
            <Link href="/shopping-list" className={cn(buttonVariants({ size: "sm" }), "mt-3")}>
              See shopping list
            </Link>
          )}
        </div>
      </div>
      <button
        type="button"
        onClick={dismiss}
        aria-label="Dismiss rainy season reminder"
        className="absolute top-1 right-1 inline-flex size-11 items-center justify-center rounded-full text-muted-foreground transition-colors outline-none hover:bg-white/10 hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/60"
      >
        <X size={18} aria-hidden="true" />
      </button>
    </section>
  );
}
