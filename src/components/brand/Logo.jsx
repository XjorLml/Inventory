import BitbitMark from "@/components/mascot/BitbitMark";
import Wordmark from "./Wordmark";
import { cn } from "@/lib/utils";

/** Bitbit's mark beside the wordmark. Its accessible name is "Pantry". */
export default function Logo({ markSize = 30, className, wordmarkClassName = "text-[1.375rem]" }) {
  return (
    <span className={cn("inline-flex items-center gap-1.5", className)}>
      <BitbitMark size={markSize} className="shrink-0" />
      <Wordmark className={wordmarkClassName} />
    </span>
  );
}
