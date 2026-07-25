import { db } from "@/db";
import { notifications } from "@/db/schema";
import { STORE } from "@/lib/store";
import { formatPrice } from "@/lib/format";
import type { OrderItem, PaymentMode } from "@/lib/types";

export type OrderMailPayload = {
  orderId: string;
  trackingNumber: string;
  customerName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  landmark?: string | null;
  mapsUrl?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  locationAccuracy?: number | null;
  paymentMode: PaymentMode;
  upiApp?: string | null;
  upiTxnId?: string | null;
  items: OrderItem[];
  subtotal: number;
  shipping: number;
  total: number;
  status: string;
};

function itemsTable(items: OrderItem[]): string {
  return items
    .map(
      (i) =>
        `• ${i.name}${i.size ? ` (Size ${i.size})` : ""} × ${i.qty} — ${formatPrice(i.price * i.qty)}`
    )
    .join("\n");
}

function locationBlock(o: OrderMailPayload): string {
  const lines = [`${o.address}`, `${o.city}, ${o.state} — ${o.pincode}`];
  if (o.landmark) lines.push(`Landmark: ${o.landmark}`);
  if (o.latitude != null && o.longitude != null) {
    lines.push(`GPS: ${o.latitude.toFixed(6)}, ${o.longitude.toFixed(6)}`);
    if (o.locationAccuracy != null) lines.push(`GPS accuracy: ±${Math.round(o.locationAccuracy)} m`);
  }
  if (o.mapsUrl) lines.push(`Google Maps: ${o.mapsUrl}`);
  return lines.join("\n");
}

function paymentBlock(o: OrderMailPayload): string {
  if (o.paymentMode === "online") {
    return [
      `Mode: ONLINE UPI (payment completed before order)`,
      `Collect to: ${STORE.upiName}`,
      `UPI ID: ${STORE.upiId}`,
      o.upiApp ? `Customer paid via: ${o.upiApp}` : null,
      o.upiTxnId ? `UTR / Txn ID: ${o.upiTxnId}` : null,
      `Amount: ${formatPrice(o.total)}`,
    ]
      .filter(Boolean)
      .join("\n");
  }
  return [
    `Mode: OFFLINE (Pay at store / Cash on delivery)`,
    `Collect ${formatPrice(o.total)} on delivery or at store`,
    `Store: ${STORE.fullAddress}`,
    `Phone: ${STORE.phoneDisplay}`,
  ].join("\n");
}

export function buildCustomerEmail(o: OrderMailPayload) {
  const subject = `Order confirmed ${o.orderId} · Track ${o.trackingNumber}`;
  const body = `Namaste ${o.customerName},

Thank you for shopping at ${STORE.name}!

ORDER DETAILS
─────────────
Order ID: ${o.orderId}
Tracking No: ${o.trackingNumber}
Status: ${o.status}

ITEMS
${itemsTable(o.items)}

Subtotal: ${formatPrice(o.subtotal)}
Shipping: ${o.shipping === 0 ? "Free (All India)" : formatPrice(o.shipping)}
Total paid / due: ${formatPrice(o.total)}

DELIVERY ADDRESS
${locationBlock(o)}

PAYMENT
${paymentBlock(o)}

Track your order:
Open /track/${o.trackingNumber} on our website

We deliver across India. For help call ${STORE.phoneDisplay}.

With regards,
${STORE.shortName}
${STORE.fullAddress}
`;
  return { to: o.email, subject, body };
}

/**
 * Full order dossier for the store owner.
 * Always addressed to STORE.ownerEmail (Thejaudhay@gmail.com).
 */
export function buildOwnerEmail(o: OrderMailPayload) {
  const subject = `🛒 NEW ORDER ${o.orderId} · ${o.customerName} · ${formatPrice(o.total)}`;
  const body = `Sai Krupa Clothing Center — New customer order

OWNER ALERT
───────────
This order notification is for: ${STORE.ownerEmail}
Please pack and dispatch at the earliest.

ORDER
─────
Order ID: ${o.orderId}
Tracking No: ${o.trackingNumber}
Status: ${o.status}
Payment: ${o.paymentMode.toUpperCase()}

CUSTOMER
────────
Name: ${o.customerName}
Email: ${o.email}
Phone: ${o.phone}

ITEMS ORDERED (what the customer booked)
────────────────────────────────────────
${itemsTable(o.items)}

Subtotal: ${formatPrice(o.subtotal)}
Shipping: ${o.shipping === 0 ? "Free" : formatPrice(o.shipping)}
TOTAL: ${formatPrice(o.total)}

SHIP TO (deliver exactly here)
─────────────────────────────
${locationBlock(o)}

PAYMENT DETAILS
───────────────
${paymentBlock(o)}

QUICK LINKS
───────────
Order page: /order/${o.orderId}
Track page: /track/${o.trackingNumber}
Owner dashboard: /admin

— Automated alert from Sai Krupa storefront
`;
  return { to: STORE.ownerEmail, subject, body };
}

/**
 * Persist + dispatch order notifications.
 * 1) Customer confirmation → customer email
 * 2) Full order dossier → Thejaudhay@gmail.com (owner)
 *
 * In production, wire SMTP/Resend via env vars. Here we always:
 * - save both messages in the notifications table (Admin → Mail log)
 * - log them server-side
 * - attempt optional webhook/SMTP if configured
 */
export async function sendOrderEmails(o: OrderMailPayload) {
  const customer = buildCustomerEmail(o);
  const owner = buildOwnerEmail(o);

  // Guarantee owner recipient is always Thejaudhay@gmail.com
  const ownerTo = STORE.ownerEmail;

  const rows = [
    {
      orderId: o.orderId,
      recipient: customer.to,
      subject: customer.subject,
      body: customer.body,
    },
    {
      orderId: o.orderId,
      recipient: ownerTo,
      subject: owner.subject,
      body: owner.body,
    },
  ];

  try {
    await db.insert(notifications).values(rows);
  } catch (err) {
    console.error("Failed to persist order notifications", err);
  }

  // Optional real email delivery when SMTP webhook is configured.
  await maybeSendExternal(customer.to, customer.subject, customer.body);
  await maybeSendExternal(ownerTo, owner.subject, owner.body);

  console.log("\n===== EMAIL → CUSTOMER =====\nTo:", customer.to, "\n", customer.subject);
  console.log("\n===== EMAIL → OWNER (Thejaudhay@gmail.com) =====\nTo:", ownerTo, "\n", owner.subject, "\n", owner.body);

  return { customer, owner: { ...owner, to: ownerTo } };
}

async function maybeSendExternal(to: string, subject: string, body: string) {
  const webhook = process.env.ORDER_EMAIL_WEBHOOK_URL;
  if (!webhook) return;
  try {
    await fetch(webhook, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        to,
        from: process.env.ORDER_EMAIL_FROM || STORE.ownerEmail,
        subject,
        text: body,
        ownerEmail: STORE.ownerEmail,
      }),
    });
  } catch (err) {
    console.error("External email webhook failed for", to, err);
  }
}
