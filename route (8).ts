import { db } from "@/db";
import { products as productsTable, reviews as reviewsTable } from "@/db/schema";
import { CATALOG, SEED_REVIEWS } from "@/lib/catalog";
import { sql } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const url = new URL(req.url);
    const force = url.searchParams.get("force") === "1";

    const existing = await db.select({ count: sql<number>`count(*)` }).from(productsTable);
    const count = Number(existing[0]?.count ?? 0);

    if (count > 0 && !force) {
      return Response.json({ ok: true, seeded: false, products: count, message: "Already seeded. Use ?force=1 to reseed." });
    }

    if (force && count > 0) {
      await db.delete(reviewsTable);
      await db.delete(productsTable);
    }

    await db.insert(productsTable).values(
      CATALOG.map((p) => ({
        slug: p.slug,
        name: p.name,
        category: p.category,
        fabric: p.fabric,
        color: p.color,
        price: p.price,
        compareAtPrice: p.compareAtPrice ?? null,
        description: p.description,
        details: p.details,
        images: p.images,
        rating: p.rating,
        reviewCount: p.reviewCount,
        featured: p.featured,
        stock: p.stock,
        badge: p.badge ?? null,
      }))
    );

    await db.insert(reviewsTable).values(
      SEED_REVIEWS.map((r) => ({
        slug: r.slug,
        author: r.author,
        rating: r.rating,
        title: r.title,
        body: r.body,
        date: r.date,
        verified: r.verified,
      }))
    );

    return Response.json({
      ok: true,
      seeded: true,
      products: CATALOG.length,
      reviews: SEED_REVIEWS.length,
    });
  } catch (err) {
    return Response.json(
      { ok: false, error: err instanceof Error ? err.message : "Seed failed" },
      { status: 500 }
    );
  }
}

export async function GET(req: Request) {
  return POST(req);
}
