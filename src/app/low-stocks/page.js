import { redirect } from "next/navigation";

// Low stock was the shopping list under another name: the same items, with
// no way to restock them. Kept as a redirect so old links and bookmarks work.
export default function LowStockPage() {
  redirect("/shopping-list");
}
