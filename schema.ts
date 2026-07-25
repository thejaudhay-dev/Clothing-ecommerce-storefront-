import { pgTable, serial, text, integer, boolean, timestamp, jsonb, real, doublePrecision } from "drizzle-orm/pg-core";
import type { OrderItem, PaymentMode } from "@/lib/types";

export const products = pgTable("products", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  category: text("category").notNull(),
  fabric: text("fabric").notNull(),
  color: text("color").notNull(),
  price: integer("price").notNull(),
  compareAtPrice: integer("compare_at_price"),
  description: text("description").notNull(),
  details: jsonb("details").notNull().$type<string[]>(),
  images: jsonb("images").notNull().$type<string[]>(),
  rating: real("rating").notNull().default(0),
  reviewCount: integer("review_count").notNull().default(0),
  featured: boolean("featured").notNull().default(false),
  stock: integer("stock").notNull().default(0),
  badge: text("badge"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const reviews = pgTable("reviews", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull(),
  author: text("author").notNull(),
  rating: integer("rating").notNull(),
  title: text("title").notNull(),
  body: text("body").notNull(),
  date: text("date").notNull(),
  verified: boolean("verified").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const orders = pgTable("orders", {
  id: serial("id").primaryKey(),
  orderId: text("order_id").notNull().unique(),
  trackingNumber: text("tracking_number").notNull().unique(),
  customerName: text("customer_name").notNull(),
  email: text("email").notNull(),
  phone: text("phone").notNull(),
  address: text("address").notNull(),
  city: text("city").notNull(),
  state: text("state").notNull(),
  pincode: text("pincode").notNull(),
  landmark: text("landmark"),
  latitude: doublePrecision("latitude"),
  longitude: doublePrecision("longitude"),
  locationAccuracy: real("location_accuracy"),
  mapsUrl: text("maps_url"),
  paymentMode: text("payment_mode").notNull().$type<PaymentMode>().default("offline"),
  upiApp: text("upi_app"),
  upiTxnId: text("upi_txn_id"),
  items: jsonb("items").notNull().$type<OrderItem[]>(),
  subtotal: integer("subtotal").notNull(),
  shipping: integer("shipping").notNull(),
  total: integer("total").notNull(),
  status: text("status").notNull().default("confirmed"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const notifications = pgTable("notifications", {
  id: serial("id").primaryKey(),
  orderId: text("order_id").notNull(),
  recipient: text("recipient").notNull(),
  subject: text("subject").notNull(),
  body: text("body").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export type ProductRow = typeof products.$inferSelect;
export type ReviewRow = typeof reviews.$inferSelect;
export type OrderRow = typeof orders.$inferSelect;
