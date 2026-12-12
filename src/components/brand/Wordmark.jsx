import { cn } from "@/lib/utils";

/**
 * The "pantry" wordmark: lowercase, "ant" in the brand colour, with a pair of
 * antennae on the "a". Screen readers get the plain word "Pantry".
 * Size it with a text-* class; the antennae scale with the font.
 */
export default function Wordmark({ className }) {
  return (
    <span
      className={cn(
        // nowrap: the inline-block "a" would otherwise let it break as "pa / ntry"
        "inline-block font-heading leading-none font-semibold tracking-tight whitespace-nowrap",
        className,
      )}
    >
      <span className="sr-only">Pantry</span>
      <span aria-hidden="true">
        p
        <span className="text-brand">
          <span className="relative inline-block">
            a
            <svg
              viewBox="0 0 24 14"
              className="absolute top-[-0.16em] left-1/2 h-[0.42em] w-[0.7em] -translate-x-1/2 overflow-visible"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M9.5 13.5 L7.5 5 L2.5 3.5" />
              <path d="M14.5 13.5 L16.5 5 L21.5 3.5" />
            </svg>
          </span>
          nt
        </span>
        ry
      </span>
    </span>
  );
}
