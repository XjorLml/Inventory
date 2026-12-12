import Bitbit from "@/components/mascot/Bitbit";
import { cn } from "@/lib/utils";

/**
 * Nothing to show yet: Bitbit, a short title, one sentence and the action
 * that fixes it. Sits a little above the true centre (more space below).
 *
 * The title is an h2 under the page's h1; pass titleAs="h1" when the empty
 * state is the whole page (the 404 page, for example).
 */
export default function EmptyState({
  mood,
  pose,
  title,
  description,
  action,
  titleAs: Title = "h2",
  size = "md",
  className,
}) {
  return (
    <div className={cn("flex flex-col items-center px-6 pt-8 pb-14 text-center", className)}>
      <Bitbit mood={mood} pose={pose} size={size} alt="" />
      <Title className="mt-4 text-xl leading-tight font-semibold">{title}</Title>
      {description && (
        <p className="mt-1.5 max-w-xs text-sm text-muted-foreground">{description}</p>
      )}
      {action && <div className="mt-6 flex flex-wrap justify-center gap-3">{action}</div>}
    </div>
  );
}
