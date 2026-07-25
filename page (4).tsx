import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import {
  getProductBySlug,
  getReviews,
  getRelatedProducts,
} from "@/lib/data";
import { ImageGallery } from "@/components/ImageGallery";
import { ProductActions } from "@/components/ProductActions";
import { ProductCard } from "@/components/ProductCard";
import { Reviews } from "@/components/Reviews";
import { Stars } from "@/components/Stars";
import { Reveal } from "@/components/Reveal";
import { formatPrice } from "@/lib/format";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Product not found" };
  return {
    title: product.name,
    description: product.description,
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const [reviews, related] = await Promise.all([
    getReviews(slug),
    getRelatedProducts(slug, 4),
  ]);

  const average =
    reviews.length > 0
      ? Math.round((reviews.reduce((s, r) => s + r.rating, 0) / reviews.length) * 10) / 10
      : product.rating;

  return (
    <div className="container-x py-8 lg:py-12">
      {/* Breadcrumb */}
      <nav className="mb-6 flex items-center gap-2 text-xs text-muted">
        <Link href="/" className="hover:text-maroon">Home</Link>
        <span>/</span>
        <Link href="/shop" className="hover:text-maroon">Shop</Link>
        <span>/</span>
        <Link href={`/shop?category=${encodeURIComponent(product.category)}`} className="hover:text-maroon">
          {product.category}
        </Link>
        <span>/</span>
        <span className="text-ink/70">{product.name}</span>
      </nav>

      <div className="grid gap-10 lg:grid-cols-2">
        <Reveal>
          <ImageGallery images={product.images} name={product.name} />
        </Reveal>

        <div>
          <p className="eyebrow">{product.category}</p>
          <h1 className="mt-2 font-serif text-3xl font-semibold leading-tight text-ink md:text-4xl">
            {product.name}
          </h1>

          <div className="mt-3 flex items-center gap-2">
            <Stars rating={average} size={18} />
            <span className="text-sm text-muted">
              {average} · {reviews.length} review{reviews.length === 1 ? "" : "s"}
            </span>
          </div>

          <p className="mt-5 text-[15px] leading-relaxed text-ink/75">{product.description}</p>

          <div className="mt-6">
            <ProductActions product={product} />
          </div>

          {/* Details */}
          <div className="mt-8 rounded-2xl border border-line bg-white/60 p-6">
            <h3 className="font-serif text-lg text-ink">Product details</h3>
            <ul className="mt-3 grid gap-2 sm:grid-cols-2">
              {product.details.map((d) => (
                <li key={d} className="flex items-start gap-2 text-sm text-ink/75">
                  <svg className="mt-0.5 text-gold" width="15" height="15" viewBox="0 0 24 24" fill="none">
                    <path d="M5 12l4 4 10-10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  {d}
                </li>
              ))}
            </ul>
            <div className="mt-4 flex flex-wrap gap-x-8 gap-y-2 border-t border-line pt-4 text-sm">
              <span className="text-muted">Fabric: <span className="text-ink">{product.fabric}</span></span>
              <span className="text-muted">Colour: <span className="text-ink">{product.color}</span></span>
              <span className="text-muted">Price: <span className="text-ink">{formatPrice(product.price)}</span></span>
            </div>
          </div>
        </div>
      </div>

      <Reviews slug={slug} initialReviews={reviews} />

      {/* Related */}
      {related.length > 0 && (
        <section className="mt-16">
          <div className="mb-8 flex items-end justify-between">
            <div>
              <p className="eyebrow">You may also like</p>
              <h2 className="mt-2 font-serif text-2xl text-ink md:text-3xl">Complete the look</h2>
            </div>
            <Link href="/shop" className="btn-outline hidden sm:inline-flex">View All</Link>
          </div>
          <div className="grid grid-cols-2 gap-4 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
            {related.map((p) => (
              <ProductCard key={p.slug} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
