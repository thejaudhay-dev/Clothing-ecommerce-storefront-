import { NextRequest } from "next/server";
import { createProduct, getProducts } from "@/lib/data";
import { STORE } from "@/lib/store";
import type { Category } from "@/lib/types";

export const dynamic = "force-dynamic";

const CATEGORIES: Category[] = ["Fabrics", "Dress Materials", "Plain Sarees"];

export async function GET() {
  const products = await getProducts();
  return Response.json({ ok: true, products });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const ownerEmail = String(body.ownerEmail || "");

    if (!STORE.isOwnerEmail(ownerEmail)) {
      return Response.json(
        { ok: false, error: "Only the store owner can add products." },
        { status: 403 }
      );
    }

    const name = String(body.name || "").trim();
    const category = String(body.category || "") as Category;
    const fabric = String(body.fabric || "").trim();
    const color = String(body.color || "").trim();
    const price = Number(body.price);
    const stock = Number(body.stock ?? 0);
    const description = String(body.description || "").trim();
    const images = Array.isArray(body.images)
      ? body.images.map(String).filter(Boolean)
      : body.image
        ? [String(body.image)]
        : [];

    if (!name || !CATEGORIES.includes(category) || !fabric || !color || !price || !description) {
      return Response.json({ ok: false, error: "Missing required product fields" }, { status: 400 });
    }

    if (price <= 0 || price >= 2000) {
      return Response.json({ ok: false, error: "Price must be between ₹1 and ₹1,999" }, { status: 400 });
    }

    const product = await createProduct({
      name,
      category,
      fabric,
      color,
      price,
      compareAtPrice: body.compareAtPrice ? Number(body.compareAtPrice) : undefined,
      description,
      details: Array.isArray(body.details) ? body.details.map(String) : undefined,
      images,
      stock: Number.isFinite(stock) ? Math.max(0, stock) : 0,
      featured: Boolean(body.featured),
      badge: body.badge ? String(body.badge) : undefined,
    });

    return Response.json({ ok: true, product });
  } catch (err) {
    return Response.json(
      { ok: false, error: err instanceof Error ? err.message : "Failed to add product" },
      { status: 500 }
    );
  }
}
