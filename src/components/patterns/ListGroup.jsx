import { cn } from "@/lib/utils";

/**
 * Rows of one list in a single card, split by hairlines. Lists sit flat on
 * the page (a border, no shadow); shadows are kept for things that float,
 * such as the nav, sheets and toasts. Children are <li> rows.
 */
export default function ListGroup({ className, children, ...props }) {
  return (
    <ul
      className={cn("divide-y overflow-hidden rounded-card border bg-card", className)}
      {...props}
    >
      {children}
    </ul>
  );
}
