"use client";

import { Plus } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * The screen's main "add" action: a 56px round button in the thumb zone,
 * above the bottom nav and aligned to the content column (not the window
 * edge). From sm up it widens to show its label; below that the label is
 * still its accessible name.
 *
 * It also leaves a spacer in the page so the last row can scroll out from
 * under it.
 */
export default function FloatingAction({ label, icon: Icon = Plus, onClick, className }) {
  return (
    <>
      <div aria-hidden="true" className="h-20" />
      <button
        type="button"
        onClick={onClick}
        className={cn(
          // right: the column is max-w-lg (32rem) with 1rem padding
          "fixed right-[max(1rem,calc(50%-15rem))] bottom-[var(--nav-space)] z-40",
          "inline-flex h-14 min-w-14 items-center justify-center gap-2 rounded-full px-4 sm:px-5",
          "bg-primary text-primary-foreground shadow-raised",
          "transition-[background-color,transform] duration-150 outline-none hover:bg-primary/90",
          "focus-visible:ring-3 focus-visible:ring-ring/60 motion-safe:active:scale-95",
          className,
        )}
      >
        <Icon size={24} strokeWidth={2.25} aria-hidden="true" />
        <span className="sr-only text-sm font-semibold sm:not-sr-only">{label}</span>
      </button>
    </>
  );
}
