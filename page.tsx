import type { Metadata } from "next";
import Link from "next/link";
import { STORE } from "@/lib/store";

export const metadata: Metadata = { title: "About" };

export default function AboutPage() {
  return (
    <div>
      <section className="relative flex min-h-[50vh] items-center overflow-hidden bg-maroon-800">
        <div className="absolute inset-0 opacity-30">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/products/tissue-silk-saree.jpg"
            alt=""
            className="h-full w-full object-cover"
          />
        </div>
        <div className="container-x relative z-10 py-16">
          <p className="eyebrow text-gold-soft">Our Story</p>
          <h1 className="mt-3 max-w-2xl font-serif text-4xl font-semibold text-cream md:text-5xl">
            {STORE.yearsInBusiness} of dressing India, beautifully
          </h1>
        </div>
      </section>

      <section className="container-x grid gap-10 py-16 lg:grid-cols-2">
        <div>
          <h2 className="font-serif text-3xl text-ink">From a small Rajampet boutique</h2>
          <p className="mt-4 leading-relaxed text-ink/75">
            {STORE.name} began in {STORE.founded} as a single counter of handpicked sarees, run by a family that believed good fabric should be accessible to everyone. Over the years we&apos;ve grown into a trusted name for fabrics, unstitched dress materials and plain sarees — but our promise hasn&apos;t changed.
          </p>
          <p className="mt-4 leading-relaxed text-ink/75">
            Every metre we sell is chosen for its weave, its colour and the way it makes you feel. We work directly with weaver clusters across Bengaluru, Varanasi, Kanchipuram and Kolkata so you get authentic, fairly sourced cloth — and the freedom to tailor it your way.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-4 self-center">
          {[
            { n: String(STORE.founded), l: "Founded in Rajampet" },
            { n: "500+", l: "Fabric & saree styles" },
            { n: "10k+", l: "Happy customers" },
            { n: "40+", l: "Weaver partners" },
          ].map((s) => (
            <div key={s.l} className="card-surface p-6 text-center">
              <p className="font-serif text-3xl text-maroon">{s.n}</p>
              <p className="mt-1 text-sm text-muted">{s.l}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-sand/40 py-16">
        <div className="container-x max-w-3xl text-center">
          <h2 className="font-serif text-3xl text-ink">What we stand for</h2>
          <div className="mt-8 grid gap-6 text-left sm:grid-cols-3">
            {[
              { t: "Authenticity", d: "Real handloom and mill-verified fabrics, never misleading blends." },
              { t: "Craft", d: "We celebrate the hands behind every weave and pay them fairly." },
              { t: "Care", d: "Friendly styling advice and easy 7-day returns, always." },
            ].map((v) => (
              <div key={v.t}>
                <h3 className="font-serif text-lg text-maroon">{v.t}</h3>
                <p className="mt-1 text-sm text-ink/70">{v.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container-x py-16 text-center">
        <h2 className="font-serif text-3xl text-ink">Come say hello</h2>
        <p className="mx-auto mt-3 max-w-md text-muted">
          Visit {STORE.name} at {STORE.fullAddress}, or shop online — we ship across India.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link href="/shop" className="btn-primary">Start Shopping</Link>
          <a href={`tel:${STORE.phone}`} className="btn-outline">Call {STORE.phoneDisplay}</a>
        </div>
      </section>
    </div>
  );
}
