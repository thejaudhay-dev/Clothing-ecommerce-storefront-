"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { STORE } from "@/lib/store";
import { formatPrice } from "@/lib/format";
import type { Category, Product } from "@/lib/types";
import { stockText, stockLabel } from "@/lib/types";

type OrderRow = {
  orderId: string;
  trackingNumber: string;
  customerName: string;
  email: string;
  phone: string;
  total: number;
  status: string;
  paymentMode: string;
  createdAt?: string;
  items: { name: string; qty: number; size?: string }[];
};

type Notif = {
  id: number;
  orderId: string;
  recipient: string;
  subject: string;
  body: string;
  createdAt?: string;
};

const OWNER_KEY = "saikrupa_owner_email";

export default function AdminPage() {
  const [email, setEmail] = useState("");
  const [authed, setAuthed] = useState(false);
  const [error, setError] = useState("");
  const [tab, setTab] = useState<"add" | "orders" | "products" | "stock" | "mail">("add");
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [notifs, setNotifs] = useState<Notif[]>([]);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState("");
  const [stockDrafts, setStockDrafts] = useState<Record<string, string>>({});
  const [stockBusy, setStockBusy] = useState<string | null>(null);

  const [form, setForm] = useState({
    name: "",
    category: "Dress Materials" as Category,
    fabric: "",
    color: "",
    price: "",
    compareAtPrice: "",
    stock: "20",
    description: "",
    image: "",
    badge: "",
    featured: false,
  });

  useEffect(() => {
    try {
      const saved = localStorage.getItem(OWNER_KEY);
      if (saved && STORE.isOwnerEmail(saved)) {
        setEmail(saved);
        setAuthed(true);
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    if (!authed) return;
    void loadData();
  }, [authed]);

  const loadData = async () => {
    const [o, p, n] = await Promise.all([
      fetch("/api/admin/orders").then((r) => r.json()).catch(() => ({ orders: [] })),
      fetch("/api/products").then((r) => r.json()).catch(() => ({ products: [] })),
      fetch("/api/admin/notifications").then((r) => r.json()).catch(() => ({ notifications: [] })),
    ]);
    setOrders(o.orders || []);
    const list = (p.products || []) as Product[];
    setProducts(list);
    setStockDrafts(Object.fromEntries(list.map((x) => [x.slug, String(x.stock)])));
    setNotifs(n.notifications || []);
  };

  const saveStock = async (slug: string, next?: number) => {
    const value = next != null ? next : Number(stockDrafts[slug]);
    if (!Number.isFinite(value) || value < 0) {
      setError("Enter a valid stock number (0 or more).");
      return;
    }
    setStockBusy(slug);
    setError("");
    setSavedMsg("");
    try {
      const res = await fetch("/api/products/stock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ownerEmail: email, slug, stock: Math.floor(value) }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed");
      setProducts((prev) => prev.map((p) => (p.slug === slug ? data.product : p)));
      setStockDrafts((d) => ({ ...d, [slug]: String(data.product.stock) }));
      setSavedMsg(`Stock updated for “${data.product.name}” → ${data.product.stock}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Stock update failed");
    } finally {
      setStockBusy(null);
    }
  };

  const login = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Access denied");
      return;
    }
    localStorage.setItem(OWNER_KEY, email.trim());
    setAuthed(true);
  };

  const logout = () => {
    localStorage.removeItem(OWNER_KEY);
    setAuthed(false);
    setEmail("");
  };

  const addProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedMsg("");
    setError("");
    try {
      const res = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ownerEmail: email,
          name: form.name,
          category: form.category,
          fabric: form.fabric,
          color: form.color,
          price: Number(form.price),
          compareAtPrice: form.compareAtPrice ? Number(form.compareAtPrice) : undefined,
          stock: Number(form.stock),
          description: form.description,
          image: form.image || undefined,
          badge: form.badge || undefined,
          featured: form.featured,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed");
      setSavedMsg(`Added “${data.product.name}” successfully.`);
      setForm({
        name: "",
        category: "Dress Materials",
        fabric: "",
        color: "",
        price: "",
        compareAtPrice: "",
        stock: "20",
        description: "",
        image: "",
        badge: "",
        featured: false,
      });
      await loadData();
      setTab("products");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add product");
    } finally {
      setSaving(false);
    }
  };

  if (!authed) {
    return (
      <div className="container-x flex max-w-md flex-col py-16">
        <p className="eyebrow">Owner access</p>
        <h1 className="mt-2 font-serif text-3xl text-ink">Store Admin</h1>
        <p className="mt-2 text-sm text-muted">
          Only the registered owner email can add products and view orders.
        </p>
        <form onSubmit={login} className="card-surface mt-8 space-y-4 p-6">
          <label className="block">
            <span className="text-sm font-medium text-ink/80">Owner email</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={STORE.ownerEmail}
              className="mt-1 w-full rounded-lg border border-line bg-white px-3 py-2.5 text-sm outline-none focus:border-maroon"
              required
            />
          </label>
          {error && <p className="text-sm text-maroon">{error}</p>}
          <button type="submit" className="btn-primary w-full">
            Enter dashboard
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="container-x py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Owner dashboard</p>
          <h1 className="mt-1 font-serif text-3xl text-ink">{STORE.shortName}</h1>
          <p className="text-sm text-muted">Signed in as {email}</p>
        </div>
        <div className="flex gap-2">
          <Link href="/shop" className="btn-outline">View shop</Link>
          <button onClick={logout} className="btn-outline">Sign out</button>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        {(
          [
            ["add", "Add product"],
            ["stock", "Update stock"],
            ["orders", `Orders (${orders.length})`],
            ["products", `Products (${products.length})`],
            ["mail", `Mail → owner`],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={`rounded-full px-4 py-2 text-sm font-medium ${
              tab === id ? "bg-maroon text-cream" : "bg-sand text-ink hover:bg-sand/80"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "add" && (
        <form onSubmit={addProduct} className="card-surface mt-6 max-w-2xl space-y-4 p-6">
          <h2 className="font-serif text-xl text-ink">Add a new product</h2>
          <p className="text-sm text-muted">Keep it simple — fill the essentials and publish.</p>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block sm:col-span-2">
              <span className="text-sm font-medium">Product name</span>
              <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-maroon" />
            </label>
            <label className="block">
              <span className="text-sm font-medium">Category</span>
              <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value as Category })} className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-maroon">
                <option>Fabrics</option>
                <option>Dress Materials</option>
                <option>Plain Sarees</option>
              </select>
            </label>
            <label className="block">
              <span className="text-sm font-medium">Stock qty</span>
              <input required type="number" min={0} value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-maroon" />
            </label>
            <label className="block">
              <span className="text-sm font-medium">Fabric</span>
              <input required value={form.fabric} onChange={(e) => setForm({ ...form, fabric: e.target.value })} className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-maroon" />
            </label>
            <label className="block">
              <span className="text-sm font-medium">Colour</span>
              <input required value={form.color} onChange={(e) => setForm({ ...form, color: e.target.value })} className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-maroon" />
            </label>
            <label className="block">
              <span className="text-sm font-medium">Price (₹ under 2000)</span>
              <input required type="number" min={1} max={1999} value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-maroon" />
            </label>
            <label className="block">
              <span className="text-sm font-medium">Compare-at price (optional)</span>
              <input type="number" min={1} max={1999} value={form.compareAtPrice} onChange={(e) => setForm({ ...form, compareAtPrice: e.target.value })} className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-maroon" />
            </label>
            <label className="block sm:col-span-2">
              <span className="text-sm font-medium">Image URL or path</span>
              <input value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} placeholder="/products/your-photo.jpg or https://..." className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-maroon" />
            </label>
            <label className="block">
              <span className="text-sm font-medium">Badge (optional)</span>
              <input value={form.badge} onChange={(e) => setForm({ ...form, badge: e.target.value })} placeholder="New / Bestseller" className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-maroon" />
            </label>
            <label className="flex items-center gap-2 pt-6 text-sm">
              <input type="checkbox" checked={form.featured} onChange={(e) => setForm({ ...form, featured: e.target.checked })} className="accent-maroon" />
              Feature on home page
            </label>
            <label className="block sm:col-span-2">
              <span className="text-sm font-medium">Description</span>
              <textarea required rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-maroon" />
            </label>
          </div>

          {error && <p className="text-sm text-maroon">{error}</p>}
          {savedMsg && <p className="text-sm text-sage">{savedMsg}</p>}

          <button type="submit" disabled={saving} className="btn-primary disabled:opacity-50">
            {saving ? "Publishing…" : "Publish product"}
          </button>
        </form>
      )}

      {tab === "orders" && (
        <div className="mt-6 space-y-4">
          {orders.length === 0 && <p className="text-muted">No orders yet.</p>}
          {orders.map((o) => (
            <div key={o.orderId} className="card-surface p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-serif text-lg text-ink">{o.orderId}</p>
                  <p className="text-sm text-muted">
                    Track {o.trackingNumber} · {o.customerName} · {o.phone}
                  </p>
                  <p className="text-xs text-muted">{o.email}</p>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-maroon">{formatPrice(o.total)}</p>
                  <p className="text-xs capitalize text-muted">{o.paymentMode} · {o.status}</p>
                </div>
              </div>
              <ul className="mt-3 space-y-1 text-sm text-ink/80">
                {o.items?.map((i, idx) => (
                  <li key={idx}>
                    • {i.name}
                    {i.size ? ` (Size ${i.size})` : ""} × {i.qty}
                  </li>
                ))}
              </ul>
              <div className="mt-3 flex gap-3 text-sm">
                <Link href={`/order/${o.orderId}`} className="text-maroon hover:underline">Order page</Link>
                <Link href={`/track/${o.trackingNumber}`} className="text-maroon hover:underline">Track</Link>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === "stock" && (
        <div className="mt-6 space-y-4">
          <div className="card-surface p-5">
            <h2 className="font-serif text-xl text-ink">Update stock easily</h2>
            <p className="mt-1 text-sm text-muted">
              Change quantity and tap Save. Set <strong>0</strong> for Out of stock, or 1–10 for Low stock.
            </p>
            {error && <p className="mt-2 text-sm text-maroon">{error}</p>}
            {savedMsg && <p className="mt-2 text-sm text-sage">{savedMsg}</p>}
          </div>
          <div className="space-y-3">
            {products.map((p) => {
              const st = stockLabel(p.stock);
              return (
                <div key={p.slug} className="card-surface flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.images[0]} alt="" className="h-16 w-14 rounded-lg object-cover" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-ink">{p.name}</p>
                    <p className="text-xs text-muted">
                      {p.category} · {formatPrice(p.price)} ·{" "}
                      <span
                        className={
                          st === "out_of_stock" ? "text-maroon" : st === "low_stock" ? "text-gold" : "text-sage"
                        }
                      >
                        {stockText(p.stock)}
                      </span>
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => saveStock(p.slug, Math.max(0, p.stock - 1))}
                      className="flex h-9 w-9 items-center justify-center rounded-full border border-line text-lg hover:border-maroon"
                      disabled={stockBusy === p.slug}
                    >
                      −
                    </button>
                    <input
                      type="number"
                      min={0}
                      value={stockDrafts[p.slug] ?? String(p.stock)}
                      onChange={(e) => setStockDrafts((d) => ({ ...d, [p.slug]: e.target.value }))}
                      className="w-20 rounded-lg border border-line px-2 py-2 text-center text-sm outline-none focus:border-maroon"
                    />
                    <button
                      type="button"
                      onClick={() => saveStock(p.slug, p.stock + 1)}
                      className="flex h-9 w-9 items-center justify-center rounded-full border border-line text-lg hover:border-maroon"
                      disabled={stockBusy === p.slug}
                    >
                      +
                    </button>
                    <button
                      type="button"
                      onClick={() => saveStock(p.slug)}
                      disabled={stockBusy === p.slug}
                      className="btn-primary px-4 py-2 text-xs disabled:opacity-50"
                    >
                      {stockBusy === p.slug ? "Saving…" : "Save"}
                    </button>
                    <button
                      type="button"
                      onClick={() => saveStock(p.slug, p.stock + 10)}
                      className="btn-outline px-3 py-2 text-xs"
                      disabled={stockBusy === p.slug}
                    >
                      +10
                    </button>
                    <button
                      type="button"
                      onClick={() => saveStock(p.slug, 0)}
                      className="rounded-full border border-maroon/30 px-3 py-2 text-xs text-maroon hover:bg-maroon/5"
                      disabled={stockBusy === p.slug}
                    >
                      Mark out
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {tab === "products" && (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((p) => {
            const st = stockLabel(p.stock);
            return (
              <div key={p.slug} className="card-surface overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.images[0]} alt={p.name} className="h-40 w-full object-cover" />
                <div className="p-4">
                  <p className="font-serif text-base text-ink">{p.name}</p>
                  <p className="text-sm text-maroon">{formatPrice(p.price)}</p>
                  <p
                    className={`mt-1 text-xs font-medium ${
                      st === "out_of_stock" ? "text-maroon" : st === "low_stock" ? "text-gold" : "text-sage"
                    }`}
                  >
                    {stockText(p.stock)}
                  </p>
                  <div className="mt-2 flex gap-3 text-sm">
                    <Link href={`/products/${p.slug}`} className="text-maroon hover:underline">
                      View
                    </Link>
                    <button type="button" onClick={() => setTab("stock")} className="text-maroon hover:underline">
                      Update stock
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {tab === "mail" && (
        <div className="mt-6 space-y-4">
          <div className="card-surface p-4 text-sm">
            <p className="font-semibold text-ink">Owner inbox</p>
            <p className="mt-1 text-muted">
              Every booking is emailed to <strong className="text-maroon">{STORE.ownerEmail}</strong> with customer
              details, items, size, payment UTR, GPS and Maps link. Customer also gets their own confirmation.
            </p>
          </div>
          <p className="text-sm text-muted">Mail log for this store:</p>
          {notifs.length === 0 && <p className="text-muted">No emails logged yet.</p>}
          {notifs.map((n) => (
            <div key={n.id} className="card-surface p-5">
              <p className="text-xs text-muted">To: {n.recipient} · Order {n.orderId}</p>
              <p className="mt-1 font-medium text-ink">{n.subject}</p>
              <pre className="mt-3 max-h-48 overflow-auto whitespace-pre-wrap rounded-lg bg-sand/50 p-3 text-xs text-ink/80">
                {n.body}
              </pre>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
