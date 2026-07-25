import Link from "next/link";
import { getFeaturedProducts, getProducts, getReviews } from "@/lib/data";
import { CATEGORIES } from "@/lib/catalog";
import { STORE } from "@/lib/store";
import { ProductCard } from "@/components/ProductCard";
import { Reveal } from "@/components/Reveal";
import { Stars } from "@/components/Stars";

const HERO_IMG = "/products/tissue-silk-saree.jpg";

export default async function HomePage() {
  const [featured, all, reviews] = await Promise.all([
    getFeaturedProducts(),
    getProducts(),
    getReviews("tissue-silk-plain-saree-rose-gold"),
  ]);

  const topReviews = reviews.slice(0, 3);

  return (
    <div>
      {/* ---------------- HERO ---------------- */}
      <section className="relative flex min-h-[78vh] items-center overflow-hidden">
        <div className="absolute inset-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={HERO_IMG} alt="Elegant draped saree" className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-maroon-800/90 via-maroon-800/55 to-ink/30" />
          <div className="absolute inset-0 bg-gradient-to-t from-cream via-transparent to-transparent" />
        </div>

        <div className="container-x relative z-10 py-20">
          <div className="max-w-xl animate-fade-up">
            <p className="eyebrow text-gold-soft">Est. {STORE.founded} · Rajampet</p>
            <h1 className="mt-4 font-serif text-4xl font-semibold leading-tight text-cream sm:text-5xl lg:text-6xl">
              Weaving elegance into every occasion
            </h1>
            <p className="mt-5 max-w-md text-base leading-relaxed text-cream/85">
              Discover handpicked fabrics, unstitched dress materials and plain sarees — curated for everyday grace and festive splendour.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/shop" className="btn-gold">
                Explore the Collection
              </Link>
              <Link
                href="/shop?category=Plain%20Sarees"
                className="rounded-full border border-cream/40 px-7 py-3 text-sm font-medium tracking-wide text-cream transition-colors hover:bg-cream/10"
              >
                Shop Plain Sarees
              </Link>
            </div>
            <div className="mt-10 flex gap-8 text-cream/80">
              <div>
                <p className="font-serif text-2xl text-cream">{STORE.yearsInBusiness}</p>
                <p className="text-xs uppercase tracking-wider text-cream/60">Of craft</p>
              </div>
              <div>
                <p className="font-serif text-2xl text-cream">10k+</p>
                <p className="text-xs uppercase tracking-wider text-cream/60">Happy customers</p>
              </div>
              <div>
                <p className="font-serif text-2xl text-cream">100%</p>
                <p className="text-xs uppercase tracking-wider text-cream/60">Authentic</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ---------------- CATEGORIES ---------------- */}
      <section className="container-x py-16 lg:py-20">
        <Reveal>
          <div className="mb-10 text-center">
            <p className="eyebrow">Browse by category</p>
            <h2 className="mt-2 font-serif text-3xl text-ink md:text-4xl">Shop by Collection</h2>
          </div>
        </Reveal>
        <div className="grid gap-6 md:grid-cols-3">
          {CATEGORIES.map((cat, i) => (
            <Reveal key={cat.name} delay={i * 100}>
              <Link
                href={`/shop?category=${encodeURIComponent(cat.name)}`}
                className="group relative block aspect-[4/5] overflow-hidden rounded-2xl shadow-md"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={cat.image}
                  alt={cat.name}
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/20 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-6">
                  <h3 className="font-serif text-2xl text-cream">{cat.name}</h3>
                  <p className="mt-1 text-sm text-cream/80">{cat.tagline}</p>
                  <span className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-gold-soft">
                    Shop now
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                      <path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </span>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ---------------- FEATURED COLLECTIONS (editorial) ---------------- */}
      <section className="container-x pb-16 lg:pb-20">
        <div className="grid gap-6 lg:grid-cols-2">
          <Reveal>
            <Link
              href="/shop?category=Dress%20Materials"
              className="group relative flex min-h-[320px] items-end overflow-hidden rounded-3xl bg-maroon p-8"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/products/wine-lehenga-set.jpg"
                alt="Dress materials"
                className="absolute inset-0 h-full w-full object-cover opacity-35 mix-blend-overlay transition-transform duration-700 group-hover:scale-105"
              />
              <div className="relative">
                <p className="text-xs font-semibold uppercase tracking-[0.28em] text-gold-soft">Unstitched</p>
                <h3 className="mt-2 font-serif text-3xl text-cream">Dress Materials & Anarkalis</h3>
                <p className="mt-2 max-w-sm text-sm text-cream/80">From daily cotton to bridal zari — tailor your perfect silhouette.</p>
              </div>
            </Link>
          </Reveal>
          <Reveal delay={100}>
            <Link
              href="/shop?category=Fabrics"
              className="group relative flex min-h-[320px] items-end overflow-hidden rounded-3xl bg-ink p-8"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/products/mint-check-dress.jpg"
                alt="Fabrics"
                className="absolute inset-0 h-full w-full object-cover opacity-40 transition-transform duration-700 group-hover:scale-105"
              />
              <div className="relative">
                <p className="text-xs font-semibold uppercase tracking-[0.28em] text-gold-soft">By the metre</p>
                <h3 className="mt-2 font-serif text-3xl text-cream">Premium Fabrics</h3>
                <p className="mt-2 max-w-sm text-sm text-cream/80">Banarasi, Kanjeevaram, Chanderi & more — woven by master artisans.</p>
              </div>
            </Link>
          </Reveal>
        </div>
      </section>

      {/* ---------------- FEATURED PRODUCTS ---------------- */}
      <section className="bg-sand/40 py-16 lg:py-20">
        <div className="container-x">
          <Reveal>
            <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="eyebrow">Handpicked for you</p>
                <h2 className="mt-2 font-serif text-3xl text-ink md:text-4xl">Featured This Season</h2>
              </div>
              <Link href="/shop" className="btn-outline">
                View All
              </Link>
            </div>
          </Reveal>
          <div className="grid grid-cols-2 gap-4 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
            {featured.map((p, i) => (
              <Reveal key={p.slug} delay={(i % 4) * 80}>
                <ProductCard product={p} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- BENEFITS ---------------- */}
      <section className="container-x py-16">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { t: "Free Shipping", d: "On all orders above ₹1,999", icon: "truck" },
            { t: "Authentic Craft", d: "Handloom & mill-verified", icon: "spark" },
            { t: "Easy Returns", d: "7-day hassle-free returns", icon: "return" },
            { t: "Expert Help", d: "Styling advice on call", icon: "help" },
          ].map((b, i) => (
            <Reveal key={b.t} delay={i * 80}>
              <div className="card-surface flex items-start gap-4 p-5">
                <span className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full bg-maroon/10 text-maroon">
                  <BenefitIcon kind={b.icon} />
                </span>
                <div>
                  <p className="font-serif text-base text-ink">{b.t}</p>
                  <p className="mt-0.5 text-sm text-muted">{b.d}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ---------------- TESTIMONIALS ---------------- */}
      <section className="bg-maroon-800 py-16 text-cream lg:py-20">
        <div className="container-x">
          <Reveal>
            <div className="mb-10 text-center">
              <p className="text-xs font-semibold uppercase tracking-[0.28em] text-gold-soft">Loved by our customers</p>
              <h2 className="mt-2 font-serif text-3xl text-cream md:text-4xl">Words from the family</h2>
            </div>
          </Reveal>
          <div className="grid gap-6 md:grid-cols-3">
            {topReviews.map((r, i) => (
              <Reveal key={i} delay={i * 100}>
                <div className="flex h-full flex-col rounded-2xl bg-cream/5 p-6 backdrop-blur">
                  <Stars rating={r.rating} size={16} className="text-gold-soft" />
                  <p className="mt-3 flex-1 font-display text-lg leading-relaxed text-cream/90">
                    &ldquo;{r.body}&rdquo;
                  </p>
                  <div className="mt-4 flex items-center gap-2">
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gold text-maroon-800 font-serif text-sm font-semibold">
                      {r.author.charAt(0)}
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-cream">{r.author}</p>
                      <p className="text-xs text-cream/60">{r.title}</p>
                    </div>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- NEWSLETTER ---------------- */}
      <section className="container-x py-16">
        <Reveal>
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-gold to-gold-soft p-10 text-center md:p-16">
            <h2 className="font-serif text-3xl text-maroon-800 md:text-4xl">Join the Sai Krupa family</h2>
            <p className="mx-auto mt-3 max-w-md text-maroon-800/80">
              Be the first to know about festive collections, styling tips and members-only offers.
            </p>
            <form className="mx-auto mt-6 flex max-w-md flex-col gap-3 sm:flex-row">
              <input
                type="email"
                placeholder="Enter your email"
                className="w-full rounded-full border border-maroon-800/20 bg-cream px-5 py-3 text-sm text-ink outline-none"
              />
              <button className="btn-primary whitespace-nowrap">Subscribe</button>
            </form>
          </div>
        </Reveal>
      </section>
    </div>
  );
}

function BenefitIcon({ kind }: { kind: string }) {
  const common = { width: 20, height: 20, viewBox: "0 0 24 24", fill: "none" } as const;
  switch (kind) {
    case "truck":
      return (
        <svg {...common}>
          <path d="M3 7h11v9H3zM14 10h4l3 3v3h-7z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
          <circle cx="7" cy="18" r="1.5" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="17" cy="18" r="1.5" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      );
    case "spark":
      return (
        <svg {...common}>
          <path d="M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
        </svg>
      );
    case "return":
      return (
        <svg {...common}>
          <path d="M4 9a8 8 0 0114-4l2 2M20 5v4h-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M20 15a8 8 0 01-14 4l-2-2M4 19v-4h4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    default:
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.5" />
          <path d="M9.5 9.5a2.5 2.5 0 113.5 2.3c-.8.4-1 .9-1 1.7M12 17h.01" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );
  }
}
