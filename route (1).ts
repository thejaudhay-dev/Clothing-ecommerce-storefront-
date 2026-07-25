import { listNotifications } from "@/lib/data";

export const dynamic = "force-dynamic";

export async function GET() {
  const notifications = await listNotifications();
  return Response.json({ ok: true, notifications });
}
