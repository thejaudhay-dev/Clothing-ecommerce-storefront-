"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Product } from "@/lib/types";
import { stockLabel, stockText } from "@/lib/types";
import { formatPrice } from "@/lib/format";
import { useCart } from "./CartProvider";
import { needsSize, SIZES, type SizeKey } from "@/lib/sizes";
import { SizeChart } from "./SizeChart";

export function ProductActions({ product }: { product: Product }) {
  const { addItem } = useCart();
  const router = useRouter();
  const [qty, setQty] = useState(1);
  const [size, setSize] = useState<SizeKey | "">("");
  const [added, setAdded] = useState(false);
  const [sizeError, setSizeError] = useState(false);

  const status = stockLabel(product.stock);
  const outOfStock = status === "out_of_stock";
  const lowStock = status === "low_stock";
  const requiresSize = needsSize(product.category);

  const discount = product.compareAtPrice
    ? Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)
    : 0;

  const ensureSize = () => {
    if (requiresSize && !size) {
      setSizeError(true);
      return false;
    }
    setSizeError(false);
    return true;
  };

  const payload = () => ({
    slug: product.slug,
    name: product.name,
    price: product.price,
    image: product.images[0],
    category: product.category,
    size: requiresSize ? size || undefined : undefined,
  });

  const handleAdd = () => {
    if (outOfStock) return;
    if (!ensureSize()) return;
    addItem(payload(), qty);
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  };

  const handleBuyNow = () => {
    if (outOfStock) return;
    if (!ensureSize()) return;
    addItem(payload(), qty);
    router.push("/checkout");
  };

  return (
    <div>
      <div className="flex items-baseline gap-3">
        <span className="font-serif text-3xl font-semibold text-maroon">{formatPrice(product.price)}</span>
        {product.compareAtPrice && (
          <span className="text-lg text-muted line-through">{formatPrice(product.compareAtPrice)}</span>
        )}
        {discount > 0 && (
          <span className="rounded-full bg-gold/15 px-2.5 py-1 text-xs font-semibold text-gold">
            Save {discount}%
          </span>
        )}
      </div>

      <p className="mt-2 text-sm text-muted">
        inclusive of all taxes ·{" "}
        <span
          className={
            outOfStock ? "font-semibold text-maroon" : lowStock ? "font-semibold text-gold" : "text-sage"
          }
        >
          {stockText(product.stock)}
        </span>
      </p>

      {requiresSize && (
        <div className="mt-5">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-ink">
              Select size <span className="text-maroon">*</span>
            </p>
            {sizeError && <p className="text-xs font-medium text-maroon">Please choose a size</p>}
          </div>
          <div className="mt-2 flex flex-wrap gap-2">
            {SIZES.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => {
                  setSize(s);
                  setSizeError(false);
                }}
                className={`min-w-12 rounded-full border px-4 py-2 text-sm font-medium transition-all ${
                  size === s
                    ? "border-maroon bg-maroon text-cream"
                    : "border-line bg-white text-ink hover:border-maroon/40"
                }`}
              >
                {s}
              </button>
            ))}
          </div>
          <SizeChart />
        </div>
      )}

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <div className="flex items-center rounded-full border border-line">
          <button
            onClick={() => setQty((q) => Math.max(1, q - 1))}
            className="flex h-11 w-11 items-center justify-center text-lg text-ink hover:text-maroon"
            aria-label="Decrease quantity"
            disabled={outOfStock}
          >
            −
          </button>
          <span className="w-10 text-center text-sm font-medium">{qty}</span>
          <button
            onClick={() => setQty((q) => Math.min(Math.max(product.stock, 1), q + 1))}
            className="flex h-11 w-11 items-center justify-center text-lg text-ink hover:text-maroon"
            aria-label="Increase quantity"
            disabled={outOfStock}
          >
            +
          </button>
        </div>

        <button
          onClick={handleAdd}
          disabled={outOfStock}
          className="btn-primary px-8 py-3.5 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {outOfStock ? (
            "Out of Stock"
          ) : added ? (
            <>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <path d="M5 12l4 4 10-10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              Added to Cart
            </>
          ) : (
            "Add to Cart"
          )}
        </button>

        <button
          onClick={handleBuyNow}
          disabled={outOfStock}
          className="btn-outline px-8 py-3.5 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Buy Now
        </button>
      </div>

      {added && (
        <p className="mt-3 text-sm text-sage">
          Added to your cart.{" "}
          <Link href="/checkout" className="font-semibold text-maroon underline-offset-2 hover:underline">
            Checkout
          </Link>
        </p>
      )}

      <ul className="mt-6 space-y-2 border-t border-line pt-5 text-sm text-ink/70">
        <li className="flex items-center gap-2">
          <Check /> Pan-India delivery to your doorstep
        </li>
        <li className="flex items-center gap-2">
          <Check /> Free shipping on orders above ₹1,999
        </li>
        <li className="flex items-center gap-2">
          <Check /> Pay online (UPI) or offline at store / COD
        </li>
        <li className="flex items-center gap-2">
          <Check /> Live tracking number after order
        </li>
      </ul>
    </div>
  );
}

function Check() {
  return (
    <svg className="text-gold" width="16" height="16" viewBox="0 0 24 24" fill="none">
      <path d="M5 12l4 4 10-10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
