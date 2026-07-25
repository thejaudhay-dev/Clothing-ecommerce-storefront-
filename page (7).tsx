"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function TrackLookupPage() {
  const [code, setCode] = useState("");
  const router = useRouter();

  return (
    <div className="container-x flex max-w-lg flex-col items-center py-16 text-center">
      <p className="eyebrow">Shipments</p>
      <h1 className="mt-2 font-serif text-3xl text-ink">Track your order</h1>
      <p className="mt-2 text-sm text-muted">
        Enter the tracking number from your confirmation email or order page.
      </p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (code.trim()) router.push(`/track/${code.trim().toUpperCase()}`);
        }}
        className="mt-8 flex w-full flex-col gap-3 sm:flex-row"
      >
        <input
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="e.g. TRK123456789"
          className="w-full rounded-full border border-line bg-white px-5 py-3 text-sm outline-none focus:border-maroon"
        />
        <button type="submit" className="btn-primary whitespace-nowrap">
          Track
        </button>
      </form>
      <Link href="/shop" className="mt-6 text-sm text-maroon hover:underline">
        Back to shop
      </Link>
    </div>
  );
}
