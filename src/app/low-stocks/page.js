import { createSupabaseServer } from "@/lib/supabase/server";
import LowStockList from "@/components/LowStockList";

export default async function LowStockPage() {
  const supabase = await createSupabaseServer();
  const { data: products, error } = await supabase
    .from("products")
    .select("*, categories(name), units(name)")
    .order("quantity", { ascending: true });

  if (error) return <p className="text-danger">Error: {error.message}</p>;

  return <LowStockList products={products ?? []} />;
}
