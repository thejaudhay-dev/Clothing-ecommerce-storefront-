export type Category = "Fabrics" | "Dress Materials" | "Plain Sarees";

export type Product = {
  slug: string;
  name: string;
  category: Category;
  fabric: string;
  color: string;
  price: number; // INR
  compareAtPrice?: number;
  description: string;
  details: string[];
  images: string[];
  rating: number;
  reviewCount: number;
  featured: boolean;
  stock: number;
  badge?: string;
};

export type Review = {
  slug: string;
  author: string;
  rating: number;
  title: string;
  body: string;
  date: string;
  verified: boolean;
};

export type CartItem = {
  slug: string;
  name: string;
  price: number;
  image: string;
  category: string;
  qty: number;
  size?: string;
};

export type OrderItem = {
  slug: string;
  name: string;
  price: number;
  qty: number;
  image: string;
  size?: string;
};

export type PaymentMode = "online" | "offline";

export type Order = {
  orderId: string;
  trackingNumber: string;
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
  status: string;
  createdAt: string;
};

export type StockLabel = "in_stock" | "low_stock" | "out_of_stock";

export function stockLabel(stock: number): StockLabel {
  if (stock <= 0) return "out_of_stock";
  if (stock <= 10) return "low_stock";
  return "in_stock";
}

export function stockText(stock: number): string {
  if (stock <= 0) return "Out of stock";
  if (stock <= 10) return `Low stock — only ${stock} left`;
  return `In stock (${stock} available)`;
}
