import { db } from "@/db";
import {
  products as productsTable,
  reviews as reviewsTable,
  orders as ordersTable,
  notifications as notificationsTable,
} from "@/db/schema";
import { desc, eq, sql } from "drizzle-orm";
import { CATALOG, SEED_REVIEWS } from "./catalog";
import type { Product, Review, Category, OrderItem, PaymentMode } from "./types";
import type { ProductRow, ReviewRow } from "@/db/schema";
import { sendOrderEmails } from "./mail";

function mapProduct(row: ProductRow): Product {
  return {
    slug: row.slug,
    name: row.name,
    category: row.category as Category,
    fabric: row.fabric,
    color: row.color,
    price: row.price,
    compareAtPrice: row.compareAtPrice ?? undefined,
    description: row.description,
    details: row.details,
    images: row.images,
    rating: row.rating,
    reviewCount: row.reviewCount,
    featured: row.featured,
    stock: row.stock,
    badge: row.badge ?? undefined,
  };
}

function mapReview(row: ReviewRow): Review {
  return {
    slug: row.slug,
    author: row.author,
    rating: row.rating,
    title: row.title,
    body: row.body,
    date: row.date,
    verified: row.verified,
  };
}

function slugify(name: string): string {
  return (
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "")
      .slice(0, 60) || "product"
  );
}

export async function getProducts(): Promise<Product[]> {
  try {
    const rows = await db.select().from(productsTable).orderBy(desc(productsTable.createdAt));
    if (rows.length) return rows.map(mapProduct);
  } catch {
    // fall back
  }
  return CATALOG;
}

export async function getProductBySlug(slug: string): Promise<Product | undefined> {
  try {
    const [row] = await db.select().from(productsTable).where(eq(productsTable.slug, slug));
    if (row) return mapProduct(row);
  } catch {
    // ignore
  }
  return CATALOG.find((p) => p.slug === slug);
}

export async function getFeaturedProducts(): Promise<Product[]> {
  const all = await getProducts();
  const featured = all.filter((p) => p.featured);
  return featured.length ? featured : all.slice(0, 8);
}

export async function getRelatedProducts(slug: string, limit = 4): Promise<Product[]> {
  const all = await getProducts();
  const current = all.find((p) => p.slug === slug);
  if (!current) return all.slice(0, limit);
  return all
    .filter((p) => p.slug !== slug && p.category === current.category)
    .concat(all.filter((p) => p.slug !== slug && p.category !== current.category))
    .slice(0, limit);
}

export async function getReviews(slug: string): Promise<Review[]> {
  let dbReviews: Review[] = [];
  try {
    const rows = await db
      .select()
      .from(reviewsTable)
      .where(eq(reviewsTable.slug, slug))
      .orderBy(desc(reviewsTable.createdAt));
    dbReviews = rows.map(mapReview);
  } catch {
    // ignore
  }
  const seeded = SEED_REVIEWS.filter((r) => r.slug === slug);
  return [...dbReviews, ...seeded].sort((a, b) => (a.date < b.date ? 1 : -1));
}

export async function addReview(input: {
  slug: string;
  author: string;
  rating: number;
  title: string;
  body: string;
}): Promise<Review> {
  const date = new Date().toISOString().slice(0, 10);
  const [row] = await db
    .insert(reviewsTable)
    .values({
      slug: input.slug,
      author: input.author,
      rating: input.rating,
      title: input.title,
      body: input.body,
      date,
      verified: false,
    })
    .returning();
  return mapReview(row);
}

export async function getOrder(orderId: string) {
  try {
    const [row] = await db.select().from(ordersTable).where(eq(ordersTable.orderId, orderId));
    return row;
  } catch {
    return undefined;
  }
}

export async function getOrderByTracking(trackingNumber: string) {
  try {
    const [row] = await db
      .select()
      .from(ordersTable)
      .where(eq(ordersTable.trackingNumber, trackingNumber));
    return row;
  } catch {
    return undefined;
  }
}

export async function listOrders() {
  try {
    return await db.select().from(ordersTable).orderBy(desc(ordersTable.createdAt));
  } catch {
    return [];
  }
}

export async function listNotifications() {
  try {
    return await db.select().from(notificationsTable).orderBy(desc(notificationsTable.createdAt));
  } catch {
    return [];
  }
}

export async function createOrder(input: {
  customerName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  landmark?: string;
  latitude?: number;
  longitude?: number;
  locationAccuracy?: number;
  mapsUrl?: string;
  paymentMode: PaymentMode;
  upiApp?: string;
  upiTxnId?: string;
  items: OrderItem[];
  subtotal: number;
  shipping: number;
  total: number;
}) {
  const stamp = Date.now().toString().slice(-8);
  const rand = Math.floor(Math.random() * 90 + 10);
  const orderId = `SK${stamp}${rand}`;
  const trackingNumber = `TRK${stamp}${Math.floor(Math.random() * 900 + 100)}`;

  // Reduce stock for ordered items (best-effort).
  for (const item of input.items) {
    try {
      await db
        .update(productsTable)
        .set({ stock: sql`GREATEST(${productsTable.stock} - ${item.qty}, 0)` })
        .where(eq(productsTable.slug, item.slug));
    } catch {
      // ignore stock update failures
    }
  }

  const [row] = await db
    .insert(ordersTable)
    .values({
      orderId,
      trackingNumber,
      customerName: input.customerName,
      email: input.email,
      phone: input.phone,
      address: input.address,
      city: input.city,
      state: input.state,
      pincode: input.pincode,
      landmark: input.landmark ?? null,
      latitude: input.latitude ?? null,
      longitude: input.longitude ?? null,
      locationAccuracy: input.locationAccuracy ?? null,
      mapsUrl: input.mapsUrl ?? null,
      paymentMode: input.paymentMode,
      upiApp: input.upiApp ?? null,
      upiTxnId: input.upiTxnId ?? null,
      items: input.items,
      subtotal: input.subtotal,
      shipping: input.shipping,
      total: input.total,
      status: "confirmed",
    })
    .returning();

  await sendOrderEmails({
    orderId: row.orderId,
    trackingNumber: row.trackingNumber,
    customerName: row.customerName,
    email: row.email,
    phone: row.phone,
    address: row.address,
    city: row.city,
    state: row.state,
    pincode: row.pincode,
    landmark: row.landmark,
    mapsUrl: row.mapsUrl,
    latitude: row.latitude,
    longitude: row.longitude,
    locationAccuracy: row.locationAccuracy,
    paymentMode: row.paymentMode as PaymentMode,
    upiApp: row.upiApp,
    upiTxnId: row.upiTxnId,
    items: row.items,
    subtotal: row.subtotal,
    shipping: row.shipping,
    total: row.total,
    status: row.status,
  });

  return row;
}

export async function createProduct(input: {
  name: string;
  category: Category;
  fabric: string;
  color: string;
  price: number;
  compareAtPrice?: number;
  description: string;
  details?: string[];
  images: string[];
  stock: number;
  featured?: boolean;
  badge?: string;
}): Promise<Product> {
  let slug = slugify(input.name);
  // Ensure uniqueness
  try {
    const existing = await db.select().from(productsTable).where(eq(productsTable.slug, slug));
    if (existing.length) slug = `${slug}-${Date.now().toString().slice(-4)}`;
  } catch {
    // ignore
  }

  const [row] = await db
    .insert(productsTable)
    .values({
      slug,
      name: input.name,
      category: input.category,
      fabric: input.fabric,
      color: input.color,
      price: input.price,
      compareAtPrice: input.compareAtPrice ?? null,
      description: input.description,
      details: input.details?.length
        ? input.details
        : [`Fabric: ${input.fabric}`, `Colour: ${input.color}`, "Pan-India delivery"],
      images: input.images.length ? input.images : ["/products/emerald-kurta-set.jpg"],
      rating: 5,
      reviewCount: 0,
      featured: Boolean(input.featured),
      stock: input.stock,
      badge: input.badge ?? null,
    })
    .returning();

  return mapProduct(row);
}

export async function updateProductStock(slug: string, stock: number) {
  const [row] = await db
    .update(productsTable)
    .set({ stock })
    .where(eq(productsTable.slug, slug))
    .returning();
  return row ? mapProduct(row) : undefined;
}
