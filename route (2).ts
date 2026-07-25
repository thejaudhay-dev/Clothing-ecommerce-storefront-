import { listOrders } from "@/lib/data";

export const dynamic = "force-dynamic";

export async function GET() {
  const orders = await listOrders();
  return Response.json({ ok: true, orders });
}
