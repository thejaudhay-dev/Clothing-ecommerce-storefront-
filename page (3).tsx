import type { Metadata } from "next";
import Link from "next/link";
import { getOrder } from "@/lib/data";
import { formatPrice } from "@/lib/format";
import { STORE } from "@/lib/store";

export const metadata: Metadata = { title: "Order Confirmed" };

export default async function OrderPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const order = await getOrder(id);

  if (!order) {
    return (
      <div className="container-x flex flex-col items-center justify-center py-24 text-center">
        <h1 className="font-serif text-2xl text-ink">Order not found</h1>
        <p className="mt-2 text-muted">We couldn&apos;t locate that order.</p>
        <Link href="/shop" className="btn-primary mt-6">Back to Shop</Link>
      </div>
    );
  }

  return (
    <div className="container-x max-w-3xl py-12 lg:py-16">
      <div className="text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-sage/15 text-sage">
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none">
            <path d="M5 12l4 4 10-10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <p className="eyebrow mt-5">Thank you for your order</p>
        <h1 className="mt-2 font-serif text-3xl text-ink md:text-4xl">
          You&apos;re all set, {order.customerName}!
        </h1>
        <p className="mt-2 text-muted">
          Confirmation sent to <span className="font-semibold text-ink">{order.email}</span>. Full order details also
          sent to the owner at <span className="font-semibold text-ink">{STORE.ownerEmail}</span>.
        </p>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <div className="card-surface p-5 text-center">
          <p className="text-xs uppercase tracking-wider text-muted">Order ID</p>
          <p className="mt-1 font-serif text-xl font-semibold text-maroon">{order.orderId}</p>
        </div>
        <div className="card-surface p-5 text-center">
          <p className="text-xs uppercase tracking-wider text-muted">Tracking number</p>
          <p className="mt-1 font-serif text-xl font-semibold text-maroon">{order.trackingNumber}</p>
          <Link href={`/track/${order.trackingNumber}`} className="mt-2 inline-block text-sm text-maroon underline-offset-2 hover:underline">
            Track shipment
          </Link>
        </div>
      </div>

      <div className="card-surface mt-6 p-6 md:p-8">
        <h2 className="font-serif text-xl text-ink">Items ordered</h2>
        <div className="mt-4 space-y-4">
          {order.items.map((i) => (
            <div key={`${i.slug}-${i.size || ""}`} className="flex gap-4">
              <div className="relative h-20 w-16 flex-shrink-0 overflow-hidden rounded-lg bg-sand">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={i.image} alt={i.name} className="h-full w-full object-cover" />
              </div>
              <div className="flex flex-1 items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-ink">{i.name}</p>
                  <p className="text-xs text-muted">
                    Qty {i.qty}
                    {i.size ? ` · Size ${i.size}` : ""}
                  </p>
                </div>
                <span className="text-sm font-semibold text-maroon">{formatPrice(i.price * i.qty)}</span>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-5 space-y-2 border-t border-line pt-4 text-sm">
          <div className="flex justify-between text-muted">
            <span>Subtotal</span>
            <span className="text-ink">{formatPrice(order.subtotal)}</span>
          </div>
          <div className="flex justify-between text-muted">
            <span>Shipping (All India)</span>
            <span className="text-ink">{order.shipping === 0 ? "Free" : formatPrice(order.shipping)}</span>
          </div>
          <div className="flex justify-between border-t border-line pt-2 font-serif text-lg font-semibold text-ink">
            <span>Total</span>
            <span className="text-maroon">{formatPrice(order.total)}</span>
          </div>
        </div>

        <div className="mt-5 grid gap-4 border-t border-line pt-5 text-sm sm:grid-cols-2">
          <div>
            <p className="font-medium text-ink">Ship to</p>
            <p className="mt-1 text-muted">
              {order.address}
              {order.landmark ? `, ${order.landmark}` : ""}
              <br />
              {order.city}, {order.state} — {order.pincode}
            </p>
            {order.latitude != null && order.longitude != null && (
              <p className="mt-2 text-xs text-muted">
                GPS {order.latitude.toFixed(5)}, {order.longitude.toFixed(5)}
                {order.locationAccuracy != null ? ` · ±${Math.round(order.locationAccuracy)} m` : ""}
              </p>
            )}
            {order.mapsUrl && (
              <a href={order.mapsUrl} target="_blank" rel="noreferrer" className="mt-2 inline-block text-maroon underline-offset-2 hover:underline">
                Open delivery pin on Google Maps
              </a>
            )}
          </div>
          <div>
            <p className="font-medium text-ink">Payment</p>
            <p className="mt-1 text-muted">
              {order.paymentMode === "online" ? (
                <>
                  Online UPI via {order.upiApp || "UPI"}
                  <br />
                  Paid to {STORE.upiName} ({STORE.upiId})
                  {order.upiTxnId ? <><br />Ref: {order.upiTxnId}</> : null}
                </>
              ) : (
                <>Offline — pay at store / on delivery</>
              )}
            </p>
            <p className="mt-3 font-medium text-ink">Contact</p>
            <p className="mt-1 text-muted">{order.phone} · {order.email}</p>
          </div>
        </div>
      </div>

      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href={`/track/${order.trackingNumber}`} className="btn-primary">Track Order</Link>
        <Link href="/shop" className="btn-outline">Continue Shopping</Link>
      </div>
    </div>
  );
}
