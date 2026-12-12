import Link from "next/link";
import EmptyState from "@/components/patterns/EmptyState";
import { buttonVariants } from "@/components/ui/button";

export const metadata = { title: "Page not found" };

// Unknown URLs for signed-in visitors (signed-out visitors are redirected
// by the middleware before they get here).
export default function NotFound() {
  return (
    <EmptyState
      titleAs="h1"
      mood="worried"
      title="This page wandered off"
      description="Bitbit looked everywhere but couldn't find it. It may have moved, or the link may be wrong."
      action={
        <Link href="/" className={buttonVariants()}>
          Back to stock list
        </Link>
      }
    />
  );
}
