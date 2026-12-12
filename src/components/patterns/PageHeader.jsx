import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

/** "1 item", "3 items", "1 category", "2 categories". */
export function formatCount(count, noun = "item", plural = `${noun}s`) {
  return `${count} ${count === 1 ? noun : plural}`;
}

/**
 * A screen's title row: the page heading, an optional count badge, an
 * optional mascot on the left and actions on the right.
 *
 * Pass as="h2" when the screen is embedded under another page's heading
 * (for example the Products list inside Settings).
 */
export default function PageHeader({
  title,
  as: Heading = "h1",
  count,
  noun,
  plural,
  countVariant = "secondary",
  description,
  mascot,
  actions,
  className,
}) {
  return (
    <div className={cn("mb-5 flex items-center gap-3", className)}>
      {mascot && <div className="shrink-0">{mascot}</div>}
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
          <Heading className="text-2xl leading-tight font-semibold tracking-tight">{title}</Heading>
          {count != null && (
            <Badge variant={countVariant}>{formatCount(count, noun, plural)}</Badge>
          )}
        </div>
        {description && <p className="mt-0.5 text-sm text-muted-foreground">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
    </div>
  );
}
