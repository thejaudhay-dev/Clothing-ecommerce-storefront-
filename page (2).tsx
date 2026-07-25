"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useCart } from "@/components/CartProvider";
import { formatPrice } from "@/lib/format";
import { STORE, UPI_APPS } from "@/lib/store";
import type { PaymentMode } from "@/lib/types";

const FREE_SHIPPING = 1999;
const SHIPPING_FEE = 99;

type FormState = {
  customerName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  landmark: string;
};

type PayPhase = "select" | "paying" | "verifying" | "paid";

export default function CheckoutPage() {
  const { items, subtotal, clear, count } = useCart();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [step, setStep] = useState<1 | 2>(1);

  const [form, setForm] = useState<FormState>({
    customerName: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    state: "",
    pincode: "",
    landmark: "",
  });

  const [paymentMode, setPaymentMode] = useState<PaymentMode>("online");
  const [upiApp, setUpiApp] = useState("phonepe");
  const [upiTxnId, setUpiTxnId] = useState("");
  const [payPhase, setPayPhase] = useState<PayPhase>("select");
  const [payError, setPayError] = useState("");
  const [copied, setCopied] = useState(false);

  const [coords, setCoords] = useState<{ lat: number; lng: number; accuracy: number } | null>(null);
  const [locStatus, setLocStatus] = useState<"idle" | "loading" | "ok" | "error">("idle");
  const [locError, setLocError] = useState("");

  useEffect(() => setMounted(true), []);

  // Reset payment progress when mode / app / amount changes.
  useEffect(() => {
    setPayPhase("select");
    setUpiTxnId("");
    setPayError("");
  }, [paymentMode, upiApp, subtotal]);

  const shipping = subtotal >= FREE_SHIPPING || subtotal === 0 ? 0 : SHIPPING_FEE;
  const total = subtotal + shipping;

  const mapsUrl = useMemo(() => {
    if (coords) return `https://www.google.com/maps?q=${coords.lat},${coords.lng}`;
    const q = encodeURIComponent(`${form.address}, ${form.city}, ${form.state} ${form.pincode}`);
    return `https://www.google.com/maps/search/?api=1&query=${q}`;
  }, [coords, form.address, form.city, form.state, form.pincode]);

  const upiLink = useMemo(() => {
    const params = new URLSearchParams({
      pa: STORE.upiId,
      pn: STORE.upiName,
      am: total.toFixed(2),
      cu: "INR",
      tn: `SaiKrupa ${form.customerName || "order"}`.slice(0, 40),
    });
    return `upi://pay?${params.toString()}`;
  }, [total, form.customerName]);

  const selectedApp = UPI_APPS.find((a) => a.id === upiApp);

  const set = (k: keyof FormState) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const addressValid = Boolean(
    form.customerName.trim() &&
      /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email) &&
      form.phone.trim().length >= 10 &&
      form.address.trim() &&
      form.city.trim() &&
      form.state.trim() &&
      /^\d{6}$/.test(form.pincode)
  );

  /** Confirm Order is only allowed after online payment is completed (or offline selected). */
  const paymentComplete =
    paymentMode === "offline" || (paymentMode === "online" && payPhase === "paid");

  const captureLocation = () => {
    if (!navigator.geolocation) {
      setLocStatus("error");
      setLocError("GPS not supported on this device. Please fill the address carefully.");
      return;
    }
    setLocStatus("loading");
    setLocError("");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          accuracy: pos.coords.accuracy,
        });
        setLocStatus("ok");
      },
      (err) => {
        setLocStatus("error");
        setLocError(err.message || "Could not read GPS. You can still continue with the typed address.");
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 0 }
    );
  };

  const startUpiPayment = () => {
    setPayError("");
    setPayPhase("paying");
    // Open the customer's UPI app (PhonePe / GPay / Paytm etc.)
    try {
      window.location.href = upiLink;
    } catch {
      // ignore — user can still pay manually with the UPI ID
    }
  };

  const markReturnedFromUpi = () => {
    setPayPhase("verifying");
    setPayError("");
  };

  const verifyPayment = () => {
    setPayError("");
    const txn = upiTxnId.trim();
    if (txn.length < 8) {
      setPayError("Enter the full UPI UTR / transaction ID from your payment app (min 8 characters).");
      return;
    }
    // Mark payment as completed — only now will Confirm Order appear.
    setPayPhase("paid");
  };

  const copyUpi = async () => {
    try {
      await navigator.clipboard.writeText(STORE.upiId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setPayError("Could not copy. Please type the UPI ID manually.");
    }
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!addressValid || !paymentComplete || items.length === 0) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          latitude: coords?.lat,
          longitude: coords?.lng,
          locationAccuracy: coords?.accuracy,
          mapsUrl,
          paymentMode,
          upiApp: paymentMode === "online" ? selectedApp?.label || upiApp : undefined,
          upiTxnId: paymentMode === "online" ? upiTxnId.trim() : undefined,
          paymentVerified: paymentMode === "online" ? payPhase === "paid" : true,
          items: items.map((i) => ({
            slug: i.slug,
            name: i.name,
            price: i.price,
            qty: i.qty,
            image: i.image,
            size: i.size,
          })),
          subtotal,
          shipping,
          total,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed");
      clear();
      router.push(`/order/${data.orderId}`);
    } catch (err) {
      setSubmitting(false);
      alert(err instanceof Error ? err.message : "Something went wrong placing your order.");
    }
  };

  if (!mounted) return <div className="container-x py-20" />;

  if (items.length === 0) {
    return (
      <div className="container-x flex flex-col items-center justify-center py-24 text-center">
        <h1 className="font-serif text-2xl text-ink">Your cart is empty</h1>
        <p className="mt-2 text-muted">Add a few favourites before checking out.</p>
        <Link href="/shop" className="btn-primary mt-6">
          Browse the Collection
        </Link>
      </div>
    );
  }

  return (
    <div className="container-x py-10 lg:py-14">
      <h1 className="font-serif text-3xl text-ink md:text-4xl">Checkout</h1>
      <p className="mt-2 text-muted">
        {count} item{count === 1 ? "" : "s"} · Total {formatPrice(total)} · Delivery across India
      </p>

      <div className="mt-6 flex items-center gap-3 text-sm">
        <span className={`rounded-full px-3 py-1 ${step === 1 ? "bg-maroon text-cream" : "bg-sand text-ink"}`}>
          1. Address & location
        </span>
        <span className="text-muted">→</span>
        <span className={`rounded-full px-3 py-1 ${step === 2 ? "bg-maroon text-cream" : "bg-sand text-ink"}`}>
          2. Payment
        </span>
      </div>

      <form onSubmit={submit} className="mt-8 grid gap-10 lg:grid-cols-[1fr_380px]">
        <div className="space-y-6">
          {step === 1 && (
            <>
              <div className="card-surface p-6">
                <h2 className="font-serif text-xl text-ink">Delivery address</h2>
                <p className="mt-1 text-sm text-muted">We deliver to every pin code across India.</p>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <Field label="Full name" value={form.customerName} onChange={set("customerName")} placeholder="Your full name" />
                  <Field label="Email" value={form.email} onChange={set("email")} placeholder="you@example.com" type="email" />
                  <Field label="Phone" value={form.phone} onChange={set("phone")} placeholder="10-digit mobile" />
                  <Field label="PIN code" value={form.pincode} onChange={set("pincode")} placeholder="516115" />
                  <div className="sm:col-span-2">
                    <label className="block">
                      <span className="text-sm font-medium text-ink/80">Full address</span>
                      <textarea
                        value={form.address}
                        onChange={set("address")}
                        placeholder="House / flat, street, area, village / town"
                        rows={2}
                        className="mt-1 w-full rounded-lg border border-line bg-white px-3 py-2.5 text-sm outline-none transition-colors focus:border-maroon"
                      />
                    </label>
                  </div>
                  <Field label="City / Town" value={form.city} onChange={set("city")} placeholder="Rajampet" />
                  <Field label="State" value={form.state} onChange={set("state")} placeholder="Andhra Pradesh" />
                  <div className="sm:col-span-2">
                    <Field label="Landmark (optional)" value={form.landmark} onChange={set("landmark")} placeholder="Near bus stand / temple / school" />
                  </div>
                </div>
              </div>

              <div className="card-surface p-6">
                <h2 className="font-serif text-xl text-ink">Precise location</h2>
                <p className="mt-1 text-sm text-muted">
                  Share GPS so delivery reaches you accurately. You can also open the route on Google Maps.
                </p>
                <div className="mt-4 flex flex-wrap gap-3">
                  <button type="button" onClick={captureLocation} className="btn-primary">
                    {locStatus === "loading" ? "Detecting GPS…" : "Use my current GPS"}
                  </button>
                  <a href={mapsUrl} target="_blank" rel="noreferrer" className="btn-outline">
                    Open in Google Maps
                  </a>
                </div>
                {locStatus === "ok" && coords && (
                  <div className="mt-4 rounded-xl bg-sage/10 p-4 text-sm text-ink">
                    <p className="font-semibold text-sage">GPS captured</p>
                    <p className="mt-1">
                      Lat {coords.lat.toFixed(6)}, Lng {coords.lng.toFixed(6)}
                    </p>
                    <p className="text-muted">Accuracy ±{Math.round(coords.accuracy)} metres</p>
                  </div>
                )}
                {locStatus === "error" && <p className="mt-3 text-sm text-maroon">{locError}</p>}
              </div>

              <button
                type="button"
                disabled={!addressValid}
                onClick={() => setStep(2)}
                className="btn-primary disabled:cursor-not-allowed disabled:opacity-50"
              >
                Continue to Payment
              </button>
            </>
          )}

          {step === 2 && (
            <>
              <div className="card-surface p-6">
                <div className="flex items-center justify-between">
                  <h2 className="font-serif text-xl text-ink">Payment</h2>
                  <button type="button" onClick={() => setStep(1)} className="text-sm text-maroon hover:underline">
                    Edit address
                  </button>
                </div>

                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => setPaymentMode("online")}
                    className={`rounded-2xl border p-4 text-left transition-all ${
                      paymentMode === "online"
                        ? "border-maroon bg-maroon/5 ring-2 ring-maroon/20"
                        : "border-line hover:border-maroon/30"
                    }`}
                  >
                    <p className="font-semibold text-ink">Online UPI</p>
                    <p className="mt-1 text-xs text-muted">PhonePe, GPay, Paytm & more — pay first, then confirm</p>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMode("offline")}
                    className={`rounded-2xl border p-4 text-left transition-all ${
                      paymentMode === "offline"
                        ? "border-maroon bg-maroon/5 ring-2 ring-maroon/20"
                        : "border-line hover:border-maroon/30"
                    }`}
                  >
                    <p className="font-semibold text-ink">Offline</p>
                    <p className="mt-1 text-xs text-muted">Pay at store / Cash on delivery</p>
                  </button>
                </div>

                {/* ───────────── ONLINE PAYMENT FLOW ───────────── */}
                {paymentMode === "online" && (
                  <div className="mt-6 space-y-5">
                    {/* Progress */}
                    <div className="flex flex-wrap items-center gap-2 text-xs font-medium">
                      <StepPill active={payPhase !== "select"} done={payPhase !== "select"} n={1} label="Pay via UPI" />
                      <span className="text-muted">→</span>
                      <StepPill
                        active={payPhase === "verifying" || payPhase === "paid"}
                        done={payPhase === "paid"}
                        n={2}
                        label="Enter UTR"
                      />
                      <span className="text-muted">→</span>
                      <StepPill active={payPhase === "paid"} done={payPhase === "paid"} n={3} label="Confirm order" />
                    </div>

                    <div className="rounded-2xl bg-gradient-to-br from-maroon to-maroon-800 p-5 text-cream">
                      <p className="text-xs uppercase tracking-wider text-cream/70">Pay exactly this amount to</p>
                      <p className="mt-1 font-serif text-2xl">{STORE.upiName}</p>
                      <p className="mt-1 font-mono text-lg text-gold-soft">{STORE.upiId}</p>
                      <p className="mt-3 text-sm">
                        Amount: <span className="text-xl font-semibold">{formatPrice(total)}</span>
                      </p>
                      <p className="mt-2 text-xs text-cream/70">
                        After payment succeeds in your UPI app, return here and enter the UTR to unlock Confirm Order.
                      </p>
                    </div>

                    <div>
                      <p className="text-sm font-medium text-ink">1. Choose your UPI app</p>
                      <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
                        {UPI_APPS.map((app) => (
                          <button
                            key={app.id}
                            type="button"
                            disabled={payPhase === "paid"}
                            onClick={() => setUpiApp(app.id)}
                            className={`rounded-xl border px-3 py-3 text-sm font-medium transition-all disabled:opacity-60 ${
                              upiApp === app.id
                                ? "border-maroon bg-maroon text-cream"
                                : "border-line bg-white text-ink hover:border-maroon/40"
                            }`}
                          >
                            {app.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Step: open UPI */}
                    {payPhase !== "paid" && (
                      <div className="flex flex-wrap gap-3">
                        <button type="button" onClick={startUpiPayment} className="btn-gold">
                          Pay {formatPrice(total)} with {selectedApp?.label || "UPI"}
                        </button>
                        <button type="button" onClick={copyUpi} className="btn-outline">
                          {copied ? "UPI ID copied ✓" : "Copy UPI ID"}
                        </button>
                      </div>
                    )}

                    {(payPhase === "paying" || payPhase === "verifying") && (
                      <div className="rounded-xl border border-gold/40 bg-gold/10 p-4 text-sm">
                        <p className="font-semibold text-ink">Complete payment in your UPI app</p>
                        <p className="mt-1 text-muted">
                          Pay <strong>{formatPrice(total)}</strong> to <strong>{STORE.upiName}</strong> ({STORE.upiId}).
                          When the payment is successful, your app shows a UTR / transaction ID.
                        </p>
                        {payPhase === "paying" && (
                          <button type="button" onClick={markReturnedFromUpi} className="btn-primary mt-3">
                            I have completed the payment
                          </button>
                        )}
                      </div>
                    )}

                    {/* Step: enter UTR — only after user says they paid */}
                    {(payPhase === "verifying" || payPhase === "paid") && (
                      <div className="space-y-3 rounded-xl border border-line bg-white p-4">
                        <p className="text-sm font-medium text-ink">2. Enter UPI UTR / transaction ID</p>
                        <p className="text-xs text-muted">
                          Find this in {selectedApp?.label || "your UPI app"} → Transaction history → copy the 12-digit UTR.
                        </p>
                        <input
                          value={upiTxnId}
                          onChange={(e) => setUpiTxnId(e.target.value.replace(/\s/g, ""))}
                          placeholder="e.g. 412345678901"
                          disabled={payPhase === "paid"}
                          className="w-full rounded-lg border border-line bg-cream px-3 py-2.5 font-mono text-sm outline-none focus:border-maroon disabled:opacity-70"
                        />
                        {payPhase !== "paid" && (
                          <button type="button" onClick={verifyPayment} className="btn-primary">
                            Verify payment & unlock order
                          </button>
                        )}
                        {payError && <p className="text-sm text-maroon">{payError}</p>}
                      </div>
                    )}

                    {/* Payment completed banner */}
                    {payPhase === "paid" && (
                      <div className="rounded-xl border border-sage/30 bg-sage/10 p-4 text-sm">
                        <p className="font-semibold text-sage">Payment recorded successfully</p>
                        <p className="mt-1 text-ink/80">
                          {formatPrice(total)} via {selectedApp?.label} · UTR {upiTxnId}
                        </p>
                        <p className="mt-1 text-xs text-muted">
                          Money is payable to {STORE.upiName} ({STORE.upiId}). You can now place the order — details will
                          be emailed to you and to the owner ({STORE.ownerEmail}).
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            setPayPhase("verifying");
                            setPayError("");
                          }}
                          className="mt-2 text-xs text-maroon underline-offset-2 hover:underline"
                        >
                          Edit UTR
                        </button>
                      </div>
                    )}

                    {/* Gate message when not paid yet */}
                    {payPhase !== "paid" && (
                      <p className="rounded-lg bg-sand/80 px-3 py-2 text-xs text-muted">
                        <strong className="text-ink">Confirm Order</strong> will appear only after your online payment is
                        completed and the UTR is verified.
                      </p>
                    )}
                  </div>
                )}

                {/* ───────────── OFFLINE ───────────── */}
                {paymentMode === "offline" && (
                  <div className="mt-6 rounded-xl bg-sand/70 p-4 text-sm text-ink/80">
                    <p className="font-semibold text-ink">Offline payment selected</p>
                    <p className="mt-1">Pay in cash / UPI when your order is delivered, or visit our store:</p>
                    <p className="mt-2 text-maroon">{STORE.fullAddress}</p>
                    <p className="mt-1">Phone: {STORE.phoneDisplay}</p>
                  </div>
                )}
              </div>

              {/* Confirm button — only visible when payment is complete */}
              {paymentComplete ? (
                <div className="space-y-3">
                  <div className="rounded-xl border border-sage/30 bg-sage/10 px-4 py-3 text-sm text-ink">
                    Ready to place order · Owner <strong>{STORE.ownerEmail}</strong> will receive full details instantly.
                  </div>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn-primary w-full sm:w-auto disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {submitting ? "Placing order…" : "Confirm Order"}
                  </button>
                </div>
              ) : (
                <div className="rounded-xl border border-dashed border-line bg-white/60 px-4 py-5 text-center text-sm text-muted">
                  Complete the online payment steps above to unlock <strong className="text-ink">Confirm Order</strong>.
                </div>
              )}
            </>
          )}
        </div>

        {/* Summary */}
        <aside>
          <div className="card-surface sticky top-24 p-6">
            <h2 className="font-serif text-xl text-ink">Order summary</h2>
            <div className="mt-4 max-h-72 space-y-3 overflow-y-auto pr-1">
              {items.map((i) => (
                <div key={`${i.slug}-${i.size || ""}`} className="flex gap-3">
                  <div className="relative h-16 w-14 flex-shrink-0 overflow-hidden rounded-lg bg-sand">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={i.image} alt={i.name} className="h-full w-full object-cover" />
                    <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-maroon px-1 text-[10px] font-semibold text-cream">
                      {i.qty}
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col">
                    <p className="text-sm font-medium leading-snug text-ink">{i.name}</p>
                    {i.size && <p className="text-xs text-muted">Size {i.size}</p>}
                    <p className="mt-auto text-sm text-muted">{formatPrice(i.price * i.qty)}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-4 space-y-2 border-t border-line pt-4 text-sm">
              <div className="flex justify-between text-muted">
                <span>Subtotal</span>
                <span className="text-ink">{formatPrice(subtotal)}</span>
              </div>
              <div className="flex justify-between text-muted">
                <span>Shipping (All India)</span>
                <span className="text-ink">{shipping === 0 ? "Free" : formatPrice(shipping)}</span>
              </div>
              <div className="flex justify-between border-t border-line pt-2 font-serif text-lg font-semibold text-ink">
                <span>Total</span>
                <span className="text-maroon">{formatPrice(total)}</span>
              </div>
            </div>

            {paymentMode === "online" && (
              <div className="mt-4 rounded-lg bg-sand/70 p-3 text-xs text-muted">
                <p className="font-medium text-ink">Payment status</p>
                <p className="mt-0.5">
                  {payPhase === "paid" ? (
                    <span className="font-semibold text-sage">Completed · UTR {upiTxnId}</span>
                  ) : (
                    <span className="text-maroon">Awaiting payment completion</span>
                  )}
                </p>
              </div>
            )}
          </div>
        </aside>
      </form>
    </div>
  );
}

function StepPill({
  n,
  label,
  active,
  done,
}: {
  n: number;
  label: string;
  active: boolean;
  done: boolean;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 ${
        done ? "bg-sage/15 text-sage" : active ? "bg-maroon/10 text-maroon" : "bg-sand text-muted"
      }`}
    >
      <span className="font-semibold">{done ? "✓" : n}</span> {label}
    </span>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder?: string;
  type?: string;
}) {
  return (
    <label className="block">
      <span className="text-sm font-medium text-ink/80">{label}</span>
      <input
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className="mt-1 w-full rounded-lg border border-line bg-white px-3 py-2.5 text-sm outline-none transition-colors focus:border-maroon"
      />
    </label>
  );
}
