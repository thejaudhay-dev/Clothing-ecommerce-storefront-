"use client";

import { useMemo, useState } from "react";
import type { Product } from "@/lib/types";
import { ProductCard } from "./ProductCard";

type SortKey = "featured" | "price-low" | "price-high" | "rating" | "popular";

const SORTS: { value: SortKey; label: string }[] = [
  { value: "featured", label: "Featured" },
  { value: "popular", label: "Most Popular" },
  { value: "rating", label: "Top Rated" },
  { value: "price-low", label: "Price: Low to High" },
  { value: "price-high", label: "Price: High to Low" },
];

export function ShopGrid({
  products,
  initialCategory = "All",
}: {
  products: Product[];
  initialCategory?: string;
}) {
  const categories = useMemo(
    () => ["All", ...Array.from(new Set(products.map((p) => p.category)))],
    [products]
  );

  const maxPrice = useMemo(
    () => Math.max(...products.map((p) => p.price), 1000),
    [products]
  );

  const [category, setCategory] = useState(initialCategory);
  const [maxPriceFilter, setMaxPriceFilter] = useState(maxPrice);
  const [sort, setSort] = useState<SortKey>("featured");
  const [query, setQuery] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);

  const filtered = useMemo(() => {
    let list = products.filter((p) => {
      if (category !== "All" && p.category !== category) return false;
      if (p.price > maxPriceFilter) return false;
      if (query.trim()) {
        const q = query.toLowerCase();
        if (
          !p.name.toLowerCase().includes(q) &&
          !p.fabric.toLowerCase().includes(q) &&
          !p.color.toLowerCase().includes(q) &&
          !p.category.toLowerCase().includes(q)
        )
          return false;
      }
      return true;
    });

    list = [...list].sort((a, b) => {
      switch (sort) {
        case "price-low":
          return a.price - b.price;
        case "price-high":
          return b.price - a.price;
        case "rating":
          return b.rating - a.rating;
        case "popular":
          return b.reviewCount - a.reviewCount;
        case "featured":
        default:
          return Number(b.featured) - Number(a.featured);
      }
    });
    return list;
  }, [products, category, maxPriceFilter, sort, query]);

  const FilterPanel = (
    <div className="space-y-7">
      <div>
        <h3 className="eyebrow mb-3">Category</h3>
        <div className="flex flex-col gap-1.5">
          {categories.map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={`flex items-center justify-between rounded-lg px-3 py-2 text-sm transition-colors ${
                category === c
                  ? "bg-maroon text-cream"
                  : "text-ink/75 hover:bg-sand"
              }`}
            >
              <span>{c}</span>
              <span className={category === c ? "text-cream/70" : "text-muted"}>
                {c === "All"
                  ? products.length
                  : products.filter((p) => p.category === c).length}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div>
        <h3 className="eyebrow mb-3">Max Price</h3>
        <input
          type="range"
          min={0}
          max={maxPrice}
          step={50}
          value={maxPriceFilter}
          onChange={(e) => setMaxPriceFilter(Number(e.target.value))}
          className="w-full accent-maroon"
        />
        <div className="mt-1 flex justify-between text-xs text-muted">
          <span>₹0</span>
          <span className="font-semibold text-maroon">₹{maxPriceFilter.toLocaleString("en-IN")}</span>
        </div>
      </div>

      <div className="rounded-xl bg-sand/60 p-4 text-sm text-ink/70">
        <p className="font-serif text-base text-maroon">Free shipping</p>
        <p className="mt-1 text-xs">On all orders above ₹1,999. Easy 7-day returns on unused items.</p>
      </div>
    </div>
  );

  return (
    <div className="container-x py-10 lg:py-14">
      <div className="mb-8 max-w-2xl">
        <p className="eyebrow">The Collection</p>
        <h1 className="mt-2 font-serif text-3xl text-ink md:text-4xl">Shop the Boutique</h1>
        <p className="mt-2 text-muted">
          Handpicked fabrics, unstitched dress materials and plain sarees — woven and finished for everyday elegance and festive occasions alike.
        </p>
      </div>

      <div className="flex flex-col gap-8 lg:flex-row">
        {/* Sidebar */}
        <aside className="hidden w-64 flex-shrink-0 lg:block">
          <div className="sticky top-24">{FilterPanel}</div>
        </aside>

        {/* Main */}
        <div className="flex-1">
          {/* Toolbar */}
          <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setMobileOpen((v) => !v)}
                className="btn-outline px-4 py-2 lg:hidden"
              >
                Filters
              </button>
              <p className="text-sm text-muted">
                <span className="font-semibold text-ink">{filtered.length}</span> product
                {filtered.length === 1 ? "" : "s"}
              </p>
            </div>

            <div className="flex items-center gap-3">
              <div className="relative hidden sm:block">
                <svg
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
                  width="16" height="16" viewBox="0 0 24 24" fill="none"
                >
                  <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="1.6" />
                  <path d="M20 20l-3-3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                </svg>
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search fabrics, colours…"
                  className="w-56 rounded-full border border-line bg-white/70 py-2 pl-9 pr-3 text-sm outline-none transition-colors focus:border-maroon"
                />
              </div>
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as SortKey)}
                className="rounded-full border border-line bg-white/70 px-4 py-2 text-sm outline-none transition-colors focus:border-maroon"
              >
                {SORTS.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Mobile filters */}
          {mobileOpen && <div className="mb-6 rounded-2xl border border-line bg-white/70 p-5 lg:hidden">{FilterPanel}</div>}

          {filtered.length === 0 ? (
            <div className="rounded-2xl border border-line bg-white/60 p-12 text-center">
              <p className="font-serif text-xl text-ink">No products match your filters</p>
              <button
                onClick={() => {
                  setCategory("All");
                  setMaxPriceFilter(maxPrice);
                  setQuery("");
                }}
                className="btn-outline mt-4"
              >
                Reset filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:gap-5 md:grid-cols-3 xl:grid-cols-4">
              {filtered.map((p) => (
                <ProductCard key={p.slug} product={p} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
