import { NextRequest } from "next/server";
import { createOrder } from "@/lib/data";
import type { PaymentMode } from "@/lib/types";
import { STORE } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      customerName,
      email,
      phone,
      address,
      city,
      state,
      pincode,
      landmark,
      latitude,
      longitude,
      locationAccuracy,
      mapsUrl,
      paymentMode,
      upiApp,
      upiTxnId,
      paymentVerified,
      items,
      subtotal,
      shipping,
      total,
    } = body;

    if (
      !customerName ||
      !email ||
      !phone ||
      !address ||
      !city ||
      !state ||
      !pincode ||
      !paymentMode ||
      !Array.isArray(items) ||
      items.length === 0
    ) {
      return Response.json({ ok: false, error: "Missing required fields" }, { status: 400 });
    }

    const mode = String(paymentMode) as PaymentMode;
    if (mode !== "online" && mode !== "offline") {
      return Response.json({ ok: false, error: "Invalid payment mode" }, { status: 400 });
    }

    // Online orders must complete payment first (UPI app + UTR + verified flag).
    if (mode === "online") {
      if (!upiApp) {
        return Response.json({ ok: false, error: "Select a UPI app and complete payment first." }, { status: 400 });
      }
      const txn = String(upiTxnId || "").trim();
      if (txn.length < 8) {
        return Response.json(
          { ok: false, error: "Enter the UPI transaction / UTR number from your payment app to continue." },
          { status: 400 }
        );
      }
      if (!paymentVerified) {
        return Response.json(
          { ok: false, error: "Complete payment before placing the order." },
          { status: 400 }
        );
      }
    }

    const order = await createOrder({
      customerName: String(customerName),
      email: String(email),
      phone: String(phone),
      address: String(address),
      city: String(city),
      state: String(state),
      pincode: String(pincode),
      landmark: landmark ? String(landmark) : undefined,
      latitude: latitude != null ? Number(latitude) : undefined,
      longitude: longitude != null ? Number(longitude) : undefined,
      locationAccuracy: locationAccuracy != null ? Number(locationAccuracy) : undefined,
      mapsUrl: mapsUrl ? String(mapsUrl) : undefined,
      paymentMode: mode,
      upiApp: upiApp ? String(upiApp) : undefined,
      upiTxnId: upiTxnId ? String(upiTxnId).trim() : undefined,
      items: items.map((i: any) => ({
        slug: String(i.slug),
        name: String(i.name),
        price: Number(i.price),
        qty: Number(i.qty),
        image: String(i.image),
        size: i.size ? String(i.size) : undefined,
      })),
      subtotal: Number(subtotal),
      shipping: Number(shipping),
      total: Number(total),
    });

    return Response.json({
      ok: true,
      orderId: order.orderId,
      trackingNumber: order.trackingNumber,
      ownerNotified: STORE.ownerEmail,
      message: `Order placed. Details sent to customer and owner (${STORE.ownerEmail}).`,
    });
  } catch (err) {
    return Response.json(
      { ok: false, error: err instanceof Error ? err.message : "Order failed" },
      { status: 500 }
    );
  }
}
