"use client";

import { useState } from "react";

export function ImageGallery({ images, name }: { images: string[]; name: string }) {
  const [active, setActive] = useState(0);
  const safeImages = images.length ? images : [""];

  return (
    <div className="flex flex-col-reverse gap-4 sm:flex-row">
      {/* Thumbnails */}
      <div className="flex gap-3 sm:flex-col">
        {safeImages.map((src, i) => (
          <button
            key={i}
            onClick={() => setActive(i)}
            className={`relative h-20 w-16 flex-shrink-0 overflow-hidden rounded-xl border-2 transition-all duration-200 ${
              active === i ? "border-maroon ring-2 ring-maroon/20" : "border-line hover:border-maroon/40"
            }`}
            aria-label={`View image ${i + 1}`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt={`${name} ${i + 1}`} className="h-full w-full object-cover" loading="lazy" />
          </button>
        ))}
      </div>

      {/* Main image */}
      <div className="relative aspect-[4/5] flex-1 overflow-hidden rounded-2xl bg-sand">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={safeImages[active]}
          alt={name}
          className="h-full w-full object-cover"
          key={active}
        />
      </div>
    </div>
  );
}
