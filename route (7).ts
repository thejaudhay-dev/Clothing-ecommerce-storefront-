import { NextRequest } from "next/server";
import { addReview } from "@/lib/data";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { slug, author, rating, title, body: reviewBody } = body;

    if (!slug || !author || !title || !reviewBody || !rating) {
      return Response.json({ ok: false, error: "Missing required fields" }, { status: 400 });
    }

    const review = await addReview({
      slug: String(slug),
      author: String(author).slice(0, 80),
      rating: Math.min(5, Math.max(1, Number(rating))),
      title: String(title).slice(0, 120),
      body: String(reviewBody).slice(0, 1000),
    });

    return Response.json({ ok: true, review });
  } catch (err) {
    return Response.json(
      { ok: false, error: err instanceof Error ? err.message : "Review failed" },
      { status: 500 }
    );
  }
}
