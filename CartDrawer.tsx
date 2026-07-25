"use client";

import Link from "next/link";
import { useEffect } from "react";
import { useCart, itemKey } from "./CartProvider";
import { formatPrice } from "@/lib/format";

export function CartDrawer() {
  const { items, isOpen, closeCart, updateQty, removeItem, subtotal, count } = useCart();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeCart();
    };
    if (isOpen) {
      document.addEventListener("keydown", onKey);
      document.body.style.overflow = "hidden";
    }
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [isOpen, closeCart]);

  const FREE_SHIPPING_THRESHOLD = 1999;
  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const progress = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);

  return (
    <div className={`fixed inset-0 z-50 ${isOpen ? "" : "pointer-events-none"}`} aria-hidden={!isOpen}>
      <div
        onClick={closeCart}
        className={`absolute inset-0 bg-ink/40 backdrop-blur-sm transition-opacity duration-300 ${
          isOpen ? "opacity-100" : "opacity-0"
        }`}
      />

      <aside
        className={`absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-cream shadow-2xl transition-transform duration-[400ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
        role="dialog"
        aria-label="Shopping cart"
      >
        <div className="flex items-center justify-between border-b border-line px-6 py-5">
          <div>
            <h2 className="font-serif text-xl text-maroon">Your Cart</h2>
            <p className="text-xs text-muted">
              {count} item{count === 1 ? "" : "s"}
            </p>
          </div>
          <button
            onClick={closeCart}
            className="flex h-9 w-9 items-center justify-center rounded-full text-ink transition-colors hover:bg-maroon/5 hover:text-maroon"
            aria-label="Close cart"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-sand text-maroon">
              <svg width="34" height="34" viewBox="0 0 24 24" fill="none">
                <path d="M6 7h12l-1 12.5a1.5 1.5 0 01-1.5 1.4H8.5A1.5 1.5 0 017 19.5L6 7z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
                <path d="M9 7V5.5a3 3 0 016 0V7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
            </div>
            <div>
              <p className="font-serif text-lg text-ink">Your cart is empty</p>
              <p className="mt-1 text-sm text-muted">Discover fabrics, dress materials & sarees crafted for you.</p>
            </div>
            <button onClick={closeCart} className="btn-primary">
              Continue Shopping
            </button>
          </div>
        ) : (
          <>
            <div className="border-b border-line px-6 py-3">
              <p className="text-xs text-muted">
                {remaining > 0 ? (
                  <>
                    Add <span className="font-semibold text-maroon">{formatPrice(remaining)}</span> for free shipping
                  </>
                ) : (
                  <span className="font-semibold text-sage">You&apos;ve unlocked free shipping!</span>
                )}
              </p>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-sand">
                <div className="h-full rounded-full bg-gold transition-all duration-500" style={{ width: `${progress}%` }} />
              </div>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto px-6 py-4">
              {items.map((item) => {
                const key = itemKey(item);
                return (
                  <div key={key} className="flex gap-4">
                    <Link
                      href={`/products/${item.slug}`}
                      onClick={closeCart}
                      className="relative h-24 w-20 flex-shrink-0 overflow-hidden rounded-xl bg-sand"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={item.image} alt={item.name} className="h-full w-full object-cover" loading="lazy" />
                    </Link>
                    <div className="flex flex-1 flex-col">
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          href={`/products/${item.slug}`}
                          onClick={closeCart}
                          className="text-sm font-medium leading-snug text-ink hover:text-maroon"
                        >
                          {item.name}
                        </Link>
                        <button
                          onClick={() => removeItem(key)}
                          className="text-muted transition-colors hover:text-maroon"
                          aria-label="Remove item"
                        >
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                            <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                          </svg>
                        </button>
                      </div>
                      <p className="mt-0.5 text-xs text-muted">
                        {item.category}
                        {item.size ? ` · Size ${item.size}` : ""}
                      </p>
                      <div className="mt-auto flex items-center justify-between pt-2">
                        <div className="flex items-center rounded-full border border-line">
                          <button
                            onClick={() => updateQty(key, item.qty - 1)}
                            className="flex h-7 w-7 items-center justify-center text-ink hover:text-maroon"
                            aria-label="Decrease quantity"
                          >
                            −
                          </button>
                          <span className="w-7 text-center text-sm">{item.qty}</span>
                          <button
                            onClick={() => updateQty(key, item.qty + 1)}
                            className="flex h-7 w-7 items-center justify-center text-ink hover:text-maroon"
                            aria-label="Increase quantity"
                          >
                            +
                          </button>
                        </div>
                        <span className="text-sm font-semibold text-maroon">{formatPrice(item.price * item.qty)}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="border-t border-line bg-white/60 px-6 py-5">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted">Subtotal</span>
                <span className="font-serif text-lg font-semibold text-ink">{formatPrice(subtotal)}</span>
              </div>
              <p className="mt-1 text-xs text-muted">Shipping across India · Pay online or offline at checkout.</p>
              <Link href="/checkout" onClick={closeCart} className="btn-primary mt-4 w-full">
                Proceed to Checkout
              </Link>
              <button
                onClick={closeCart}
                className="mt-2 w-full text-center text-sm font-medium text-muted transition-colors hover:text-maroon"
              >
                Continue shopping
              </button>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
