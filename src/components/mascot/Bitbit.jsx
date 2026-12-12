"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";

export const POSES = ["happy", "worried", "sad", "carry", "umbrella", "wave", "cheer"];

export const SIZES = { sm: 64, md: 120, lg: 200, xl: 280 };

export const DESCRIPTIONS = {
  happy: "Bitbit the ant, smiling",
  worried: "Bitbit the ant, looking worried",
  sad: "Bitbit the ant, looking sad",
  carry: "Bitbit the ant, carrying an armful of food",
  umbrella: "Bitbit the ant under an umbrella",
  wave: "Bitbit the ant, waving",
  cheer: "Bitbit the ant, cheering",
};

export const DEFAULT_TIPS = {
  happy: [
    "Everything's stocked. Nice work!",
    "Give every item a minimum and I'll tell you when it runs low.",
  ],
  worried: [
    "A few things are running low. They're on your shopping list.",
    "Restock the low items before they run out.",
  ],
  sad: [
    "Something ran out! It's at the top of your shopping list.",
    "Out of something? Restock it from your shopping list.",
  ],
  carry: ["Stocking up, one trip at a time."],
  umbrella: [
    "Rainy season is coming. Stock up on rice, canned goods, candles and batteries.",
    "Keep drinking water and a flashlight handy for brownouts.",
  ],
  wave: ["Hi, I'm Bitbit! I keep an eye on your pantry."],
  cheer: ["All stocked up!"],
};

// A small reaction when the pose changes
const REACTIONS = {
  worried: "motion-safe:animate-wobble",
  sad: "motion-safe:animate-droop",
};
const DEFAULT_REACTION = "motion-safe:animate-hop";

const TIP_MS = 5000;

// Where the tip bubble opens. "bottom-start" suits Bitbit at the top-left of
// a page, where a centred bubble above would run off screen or under the header.
const TIP_PLACEMENTS = {
  top: "bottom-full left-1/2 mb-2 -translate-x-1/2",
  "bottom-start": "top-full left-0 mt-2",
};

const srcFor = (pose) => `/mascot/bitbit-${pose}.webp`;

/**
 * Bitbit the ant.
 *
 * mood: happy | worried | sad. pose overrides it (carry, umbrella, wave, cheer).
 * size: sm (64) | md (120) | lg (200) | xl (280), or a number of px.
 * alt: describes the pose by default; pass "" when nearby text says the same.
 * interactive: tapping wiggles Bitbit and shows a tip (tips: string[]),
 *   in a bubble placed by tipPlacement: top (default) | bottom-start.
 * rainy: a gentle bob, for the rainy season.
 */
export default function Bitbit({
  mood = "happy",
  pose,
  size = "md",
  alt,
  interactive = false,
  tips,
  tipPlacement = "top",
  rainy = false,
  priority = false,
  className,
}) {
  const requested = pose ?? mood;
  const current = POSES.includes(requested) ? requested : "happy";
  const px = typeof size === "number" ? size : (SIZES[size] ?? SIZES.md);

  // Crossfade: keep the outgoing pose on screen while the new one fades in
  const [shown, setShown] = useState(current);
  const [previous, setPrevious] = useState(null);
  const [motion, setMotion] = useState(null); // "react" | "wiggle" | null
  if (current !== shown) {
    setPrevious(shown);
    setShown(current);
    setMotion("react");
  }

  // tipIndex >= 0: that tip is showing. Negative: hidden, and the next tap
  // shows tip (-1 - tipIndex), so tips keep cycling after one auto-hides.
  const [tipIndex, setTipIndex] = useState(-1);
  const tipList = tips?.length ? tips : DEFAULT_TIPS[shown];
  const tip = tipIndex >= 0 ? tipList[tipIndex % tipList.length] : null;

  useEffect(() => {
    if (tipIndex < 0) return;
    const timer = setTimeout(() => setTipIndex(-2 - tipIndex), TIP_MS);
    return () => clearTimeout(timer);
  }, [tipIndex]);

  const showTip = () => {
    setMotion("wiggle");
    setTipIndex((i) => (i >= 0 ? i + 1 : -1 - i));
  };

  const description = alt ?? DESCRIPTIONS[shown];
  const motionClass =
    motion === "wiggle"
      ? "motion-safe:animate-wiggle"
      : motion === "react"
        ? (REACTIONS[shown] ?? DEFAULT_REACTION)
        : undefined;

  const art = (
    <span
      className={cn(
        "relative block origin-bottom drop-shadow-[0_4px_10px_rgb(58_35_24/0.18)] dark:drop-shadow-[0_4px_12px_rgb(0_0_0/0.45)]",
        motionClass,
      )}
      style={{ width: px, height: px }}
      onAnimationEnd={(event) => {
        if (event.target === event.currentTarget) setMotion(null);
      }}
    >
      {previous && (
        <Image
          key={`out-${previous}`}
          src={srcFor(previous)}
          alt=""
          aria-hidden="true"
          width={px}
          height={px}
          className="absolute inset-0 animate-out fade-out fill-mode-forwards duration-200"
          onAnimationEnd={() => setPrevious(null)}
        />
      )}
      <Image
        key={shown}
        src={srcFor(shown)}
        alt={interactive ? "" : description}
        width={px}
        height={px}
        priority={priority}
        draggable={false}
        className={cn("absolute inset-0 select-none", previous && "animate-in fade-in duration-200")}
      />
    </span>
  );

  const bob = rainy ? "motion-safe:animate-bob" : undefined;

  if (!interactive) {
    return <span className={cn("relative inline-block", bob, className)}>{art}</span>;
  }

  return (
    <span className={cn("relative inline-flex flex-col items-center", className)}>
      <button
        type="button"
        onClick={showTip}
        aria-label={description ? `${description}. Get a tip` : "Get a tip from Bitbit"}
        className={cn(
          "relative cursor-pointer rounded-full outline-none focus-visible:ring-3 focus-visible:ring-ring/60",
          bob,
        )}
      >
        {art}
      </button>
      {/* Always rendered, so screen readers hear each new tip */}
      <span role="status" aria-live="polite" className="pointer-events-none">
        {tip && (
          <span className={cn("absolute z-10 w-max max-w-56 rounded-2xl bg-popover px-3 py-2 text-center text-sm text-popover-foreground shadow-raised ring-1 ring-border motion-safe:animate-in motion-safe:fade-in motion-safe:zoom-in-95", TIP_PLACEMENTS[tipPlacement] ?? TIP_PLACEMENTS.top)}>
            {tip}
          </span>
        )}
      </span>
    </span>
  );
}
