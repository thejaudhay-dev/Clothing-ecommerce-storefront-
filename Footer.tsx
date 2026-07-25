import Link from "next/link";
import { STORE } from "@/lib/store";

export function Footer() {
  return (
    <footer className="mt-20 border-t border-line bg-maroon-800 text-cream/80">
      <div className="container-x grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gold text-maroon-800">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <path d="M12 2.5l2.4 5 5.4.8-3.9 3.8.9 5.4L12 20.4 7.2 17.5l.9-5.4L4.2 8.3l5.4-.8z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
              </svg>
            </span>
            <span className="font-serif text-xl font-semibold text-cream">Sai Krupa</span>
          </div>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-cream/70">
            A family boutique for fine fabrics, unstitched dress materials and plain sarees — bringing timeless Indian craftsmanship to your wardrobe.
          </p>
        </div>

        <div>
          <h4 className="font-serif text-base text-cream">Shop</h4>
          <ul className="mt-4 space-y-2 text-sm">
            <li><Link href="/shop" className="hover:text-gold">All Products</Link></li>
            <li><Link href="/shop?category=Fabrics" className="hover:text-gold">Fabrics</Link></li>
            <li><Link href="/shop?category=Dress%20Materials" className="hover:text-gold">Dress Materials</Link></li>
            <li><Link href="/shop?category=Plain%20Sarees" className="hover:text-gold">Plain Sarees</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-serif text-base text-cream">Company</h4>
          <ul className="mt-4 space-y-2 text-sm">
            <li><Link href="/about" className="hover:text-gold">Our Story</Link></li>
            <li><Link href="/track" className="hover:text-gold">Track Order</Link></li>
            <li><Link href="/admin" className="hover:text-gold">Owner Login</Link></li>
            <li><Link href="/about" className="hover:text-gold">Contact Us</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-serif text-base text-cream">Stay in touch</h4>
          <p className="mt-4 text-sm text-cream/70">Festive offers & new arrivals, straight to your inbox.</p>
          <form className="mt-3 flex overflow-hidden rounded-full border border-cream/30">
            <input
              type="email"
              placeholder="Email address"
              className="w-full bg-transparent px-4 py-2 text-sm text-cream outline-none placeholder:text-cream/40"
            />
            <button className="bg-gold px-4 text-sm font-medium text-maroon-800 transition-colors hover:bg-gold-soft">
              Join
            </button>
          </form>
          <p className="mt-4 text-xs text-cream/50">
            📍 {STORE.addressLine1},<br />
            {STORE.addressLine2}<br />
            ✆ {STORE.phoneDisplay}
          </p>
        </div>
      </div>
      <div className="border-t border-cream/15 py-5">
        <p className="container-x text-center text-xs text-cream/50">
          © {new Date().getFullYear()} Sai Krupa Clothing Store. Crafted with care. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
