import { NextRequest } from "next/server";
import { STORE } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const email = String(body.email || "").trim();

    if (!STORE.isOwnerEmail(email)) {
      return Response.json(
        { ok: false, error: "Access denied. Only the registered owner email can manage the store." },
        { status: 403 }
      );
    }

    return Response.json({
      ok: true,
      owner: {
        email: STORE.ownerEmail,
        name: STORE.shortName,
      },
    });
  } catch {
    return Response.json({ ok: false, error: "Login failed" }, { status: 500 });
  }
}
