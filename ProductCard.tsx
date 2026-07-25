"use client";

import Link from "next/link";
import { useState } from "react";
import type { Product } from "@/lib/types";
import { stockLabel, stockText } from "@/lib/types";
import { formatPrice } from "@/lib/format";
import { Stars } from "./Stars";
import { useCart } from "./CartProvider";
import { needsSize } from "@/lib/sizes";

export function ProductCard({ product }: { product: Product }) {
  const { addItem } = useCart();
  const [added, setAdded] = useState(false);
  const status = stockLabel(product.stock);
  const outOfStock = status === "out_of_stock";
  const lowStock = status === "low_stock";
  const requiresSize = needsSize(product.category);

  const handleAdd = () => {
    if (outOfStock) return;
    // For sized items, send user to PDP to pick size.
    if (requiresSize) {
      window.location.href = `/products/${product.slug}`;
      return;
    }
    addItem({
      slug: product.slug,
      name: product.name,
      price: product.price,
      image: product.images[0],
      category: product.category,
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 1400);
  };

  const discount = product.compareAtPrice
    ? Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)
    : 0;

  return (
    <div className="group relative flex flex-col overflow-hidden rounded-2xl border border-line bg-white/70 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-maroon/5">
      <Link href={`/products/${product.slug}`} className="relative block aspect-[4/5] overflow-hidden bg-sand">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={product.images[0]}
          alt={product.name}
          loading="lazy"
          className={`h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105 ${
            outOfStock ? "opacity-60 grayscale" : ""
          }`}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/10 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
        {product.badge && !outOfStock && (
          <span className="absolute left-3 top-3 rounded-full bg-maroon px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-cream shadow-sm">
            {product.badge}
          </span>
        )}
        {outOfStock && (
          <span className="absolute left-3 top-3 rounded-full bg-ink/80 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-cream">
            Out of stock
          </span>
        )}
        {!outOfStock && lowStock && (
          <span className="absolute left-3 top-3 rounded-full bg-gold px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-white shadow-sm">
            Low stock
          </span>
        )}
        {discount > 0 && !outOfStock && (
          <span className="absolute right-3 top-3 rounded-full bg-gold px-2.5 py-1 text-[10px] font-semibold text-white shadow-sm">
            −{discount}%
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <p className="text-[11px] font-medium uppercase tracking-wider text-muted">{product.category}</p>
        <Link
          href={`/products/${product.slug}`}
          className="mt-1 line-clamp-2 font-serif text-base font-medium leading-snug text-ink transition-colors hover:text-maroon"
        >
          {product.name}
        </Link>
        <p className="mt-0.5 text-xs text-muted">
          {product.fabric} · {product.color}
        </p>

        <div className="mt-2 flex items-center gap-1.5">
          <Stars rating={product.rating} size={14} />
          <span className="text-xs text-muted">({product.reviewCount})</span>
        </div>

        <p
          className={`mt-1 text-[11px] font-medium ${
            outOfStock ? "text-maroon" : lowStock ? "text-gold" : "text-sage"
          }`}
        >
          {stockText(product.stock)}
        </p>

        <div className="mt-auto flex items-end justify-between pt-3">
          <div className="flex items-baseline gap-2">
            <span className="font-serif text-lg font-semibold text-maroon">{formatPrice(product.price)}</span>
            {product.compareAtPrice && (
              <span className="text-xs text-muted line-through">{formatPrice(product.compareAtPrice)}</span>
            )}
          </div>
          <button
            onClick={handleAdd}
            disabled={outOfStock}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-maroon text-cream transition-all duration-300 hover:bg-maroon-700 active:scale-90 disabled:cursor-not-allowed disabled:opacity-40"
            aria-label={`Add ${product.name} to cart`}
          >
            {added ? (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <path d="M5 12l4 4 10-10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            ) : (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
