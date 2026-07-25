import type { Metadata } from "next";
import Link from "next/link";
import { getOrderByTracking } from "@/lib/data";
import { formatPrice, formatDate } from "@/lib/format";
import { STORE } from "@/lib/store";

export const metadata: Metadata = { title: "Track Order" };

const STEPS = [
  { key: "confirmed", label: "Order confirmed" },
  { key: "packed", label: "Packed at Rajampet store" },
  { key: "shipped", label: "In transit (All India)" },
  { key: "out_for_delivery", label: "Out for delivery" },
  { key: "delivered", label: "Delivered" },
];

function stepIndex(status: string) {
  const map: Record<string, number> = {
    confirmed: 0,
    packed: 1,
    shipped: 2,
    out_for_delivery: 3,
    delivered: 4,
  };
  return map[status] ?? 0;
}

export default async function TrackPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const order = await getOrderByTracking(decodeURIComponent(code));

  if (!order) {
    return (
      <div className="container-x flex flex-col items-center py-24 text-center">
        <h1 className="font-serif text-2xl text-ink">Tracking not found</h1>
        <p className="mt-2 text-muted">Check the number and try again.</p>
        <Link href="/track" className="btn-primary mt-6">Try another number</Link>
      </div>
    );
  }

  const active = stepIndex(order.status);

  return (
    <div className="container-x max-w-3xl py-12">
      <p className="eyebrow">Live tracking</p>
      <h1 className="mt-2 font-serif text-3xl text-ink">Tracking {order.trackingNumber}</h1>
      <p className="mt-1 text-sm text-muted">
        Order <span className="font-semibold text-ink">{order.orderId}</span> · Placed{" "}
        {order.createdAt ? formatDate(new Date(order.createdAt).toISOString().slice(0, 10)) : "—"}
      </p>

      <div className="card-surface mt-8 p-6">
        <ol className="space-y-4">
          {STEPS.map((s, i) => {
            const done = i <= active;
            return (
              <li key={s.key} className="flex gap-4">
                <span
                  className={`mt-0.5 flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
                    done ? "bg-maroon text-cream" : "bg-sand text-muted"
                  }`}
                >
                  {done ? "✓" : i + 1}
                </span>
                <div>
                  <p className={`text-sm font-medium ${done ? "text-ink" : "text-muted"}`}>{s.label}</p>
                  {i === active && <p className="text-xs text-sage">Current status</p>}
                </div>
              </li>
            );
          })}
        </ol>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <div className="card-surface p-5">
          <h2 className="font-serif text-lg text-ink">Delivery address</h2>
          <p className="mt-2 text-sm text-muted">
            {order.customerName}
            <br />
            {order.address}
            {order.landmark ? `, ${order.landmark}` : ""}
            <br />
            {order.city}, {order.state} — {order.pincode}
            <br />
            {order.phone}
          </p>
          {order.latitude != null && order.longitude != null && (
            <p className="mt-2 text-xs text-muted">
              GPS {order.latitude.toFixed(5)}, {order.longitude.toFixed(5)}
              {order.locationAccuracy != null ? ` · ±${Math.round(order.locationAccuracy)} m` : ""}
            </p>
          )}
          {order.mapsUrl && (
            <a
              href={order.mapsUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-3 inline-flex text-sm font-medium text-maroon underline-offset-2 hover:underline"
            >
              Open route on Google Maps →
            </a>
          )}
        </div>

        <div className="card-surface p-5">
          <h2 className="font-serif text-lg text-ink">Shipment summary</h2>
          <ul className="mt-2 space-y-2 text-sm text-muted">
            {order.items.map((i) => (
              <li key={`${i.slug}-${i.size || ""}`}>
                {i.name}
                {i.size ? ` (Size ${i.size})` : ""} × {i.qty} — {formatPrice(i.price * i.qty)}
              </li>
            ))}
          </ul>
          <p className="mt-3 font-semibold text-maroon">Total {formatPrice(order.total)}</p>
          <p className="mt-1 text-xs text-muted">
            Payment: {order.paymentMode === "online" ? `Online UPI (${order.upiApp || "UPI"})` : "Offline"}
          </p>
          <p className="mt-3 text-xs text-muted">
            From {STORE.name}, {STORE.city}. Help: {STORE.phoneDisplay}
          </p>
        </div>
      </div>

      <div className="mt-8 flex flex-wrap gap-3">
        <Link href={`/order/${order.orderId}`} className="btn-outline">Order details</Link>
        <Link href="/shop" className="btn-primary">Shop more</Link>
      </div>
    </div>
  );
}
