import Image from "next/image";
import Wordmark from "./Wordmark";
import { cn } from "@/lib/utils";

/**
 * Bitbit's head (from the brand art, like the app icons) beside the wordmark.
 * Its accessible name is "Pantry".
 */
export default function Logo({ markSize = 30, className, wordmarkClassName = "text-[1.375rem]" }) {
  return (
    <span className={cn("inline-flex items-center gap-1.5", className)}>
      <Image
        src="/mascot/bitbit-head.webp"
        alt=""
        width={markSize}
        height={markSize}
        loading="eager"
        className="shrink-0"
      />
      <Wordmark className={wordmarkClassName} />
    </span>
  );
}
