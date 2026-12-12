import RainBackdrop from "./RainBackdrop";
import { cn } from "@/lib/utils";

/**
 * A full-screen "rainy night" surface: dark tokens in either theme, a soft
 * glow and falling rain. Used for the sign-in and signing-in screens.
 */
export default function RainyNight({ children, className }) {
  return (
    <div
      className={cn(
        "dark relative isolate flex min-h-dvh flex-col overflow-hidden bg-background text-foreground",
        className,
      )}
    >
      <div
        aria-hidden="true"
        className="absolute -top-40 left-1/2 -z-10 h-[28rem] w-[44rem] -translate-x-1/2 rounded-full bg-rain/15 blur-3xl"
      />
      <RainBackdrop className="-z-10" />
      {children}
    </div>
  );
}
