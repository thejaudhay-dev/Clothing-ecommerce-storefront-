import { NextRequest } from "next/server";
import { updateProductStock } from "@/lib/data";
import { STORE } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const ownerEmail = String(body.ownerEmail || "");
    if (!STORE.isOwnerEmail(ownerEmail)) {
      return Response.json({ ok: false, error: "Only the store owner can update stock." }, { status: 403 });
    }

    const slug = String(body.slug || "");
    const stock = Number(body.stock);
    if (!slug || !Number.isFinite(stock) || stock < 0) {
      return Response.json({ ok: false, error: "Invalid stock update" }, { status: 400 });
    }

    const product = await updateProductStock(slug, Math.floor(stock));
    if (!product) {
      return Response.json({ ok: false, error: "Product not found" }, { status: 404 });
    }

    return Response.json({ ok: true, product });
  } catch (err) {
    return Response.json(
      { ok: false, error: err instanceof Error ? err.message : "Stock update failed" },
      { status: 500 }
    );
  }
}
