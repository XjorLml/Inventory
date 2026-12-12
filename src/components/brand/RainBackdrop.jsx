import { cn } from "@/lib/utils";

// Fixed streak layout (no Math.random, so server and client render the same)
const STREAKS = Array.from({ length: 26 }, (_, i) => ({
  left: (i * 37 + 11) % 100,
  delay: -((i * 0.47) % 2.4),
  duration: 1.1 + ((i * 13) % 7) * 0.12,
  opacity: 0.35 + ((i * 7) % 5) * 0.12,
}));

/**
 * Soft falling rain behind a section. Decorative, and hidden entirely when
 * the user prefers reduced motion. The parent needs position and overflow-hidden.
 */
export default function RainBackdrop({ className }) {
  return (
    <div
      aria-hidden="true"
      className={cn("pointer-events-none absolute inset-0 motion-reduce:hidden", className)}
    >
      {STREAKS.map(({ left, delay, duration, opacity }, i) => (
        <span
          key={i}
          className="absolute inset-y-0 w-px overflow-hidden"
          style={{ left: `${left}%`, opacity }}
        >
          {/* Full height, with the bright streak in its last 12%: sliding it
              from -100% to 100% sweeps the streak top to bottom */}
          <span
            className="block h-full w-full animate-rain bg-[linear-gradient(to_bottom,transparent_88%,rgb(124_195_234/0.55))]"
            style={{ animationDelay: `${delay}s`, animationDuration: `${duration}s` }}
          />
        </span>
      ))}
    </div>
  );
}
