import type { Metadata } from "next";
import { getProducts } from "@/lib/data";
import { ShopGrid } from "@/components/ShopGrid";

export const metadata: Metadata = {
  title: "Shop",
  description: "Browse fabrics, dress materials and plain sarees at Sai Krupa.",
};

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { category } = await searchParams;
  const products = await getProducts();
  const initialCategory = category || "All";

  return <ShopGrid products={products} initialCategory={initialCategory} />;
}
