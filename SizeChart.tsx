"use client";

import { useState } from "react";
import { BODY_MEASUREMENTS, SIZE_CHART, fmtIn } from "@/lib/sizes";

export function SizeChart() {
  const [open, setOpen] = useState(false);

  return (
    <div className="mt-5">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="inline-flex items-center gap-2 text-sm font-medium text-maroon underline-offset-4 hover:underline"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M4 7h16M4 12h10M4 17h14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
        {open ? "Hide size chart" : "View size chart"}
      </button>

      {open && (
        <div className="mt-3 space-y-4 rounded-2xl border border-line bg-white/80 p-4 shadow-sm">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-muted">Garment size chart (inches)</p>
            <div className="mt-2 overflow-x-auto">
              <table className="min-w-full text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-line text-muted">
                    <th className="py-2 pr-3 font-medium">Size</th>
                    <th className="py-2 pr-3 font-medium">Bust</th>
                    <th className="py-2 pr-3 font-medium">To Fit Bust</th>
                    <th className="py-2 pr-3 font-medium">To Fit Waist</th>
                    <th className="py-2 pr-3 font-medium">Waist</th>
                  </tr>
                </thead>
                <tbody>
                  {SIZE_CHART.map((r) => (
                    <tr key={r.size} className="border-b border-line/60 text-ink">
                      <td className="py-2 pr-3 font-semibold text-maroon">{r.size}</td>
                      <td className="py-2 pr-3">{fmtIn(r.bust)}</td>
                      <td className="py-2 pr-3">{fmtIn(r.toFitBust)}</td>
                      <td className="py-2 pr-3">{fmtIn(r.toFitWaist)}</td>
                      <td className="py-2 pr-3">{fmtIn(r.waist)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-muted">
              Body measurements (inches)
            </p>
            <div className="mt-2 overflow-x-auto">
              <table className="min-w-full text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-line text-muted">
                    <th className="py-2 pr-3 font-medium">Across Shoulder</th>
                    <th className="py-2 pr-3 font-medium">To Fit Bust</th>
                    <th className="py-2 pr-3 font-medium">To Fit Waist</th>
                    <th className="py-2 pr-3 font-medium">To Fit Hip</th>
                  </tr>
                </thead>
                <tbody>
                  {BODY_MEASUREMENTS.map((r, i) => (
                    <tr key={i} className="border-b border-line/60 text-ink">
                      <td className="py-2 pr-3">{fmtIn(r.acrossShoulder)}</td>
                      <td className="py-2 pr-3">{fmtIn(r.toFitBust)}</td>
                      <td className="py-2 pr-3">{fmtIn(r.toFitWaist)}</td>
                      <td className="py-2 pr-3">{fmtIn(r.toFitHip)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <p className="text-xs text-muted">
            Measurements are in inches. For sarees, size selection is not required — one size fits all with a standard blouse piece.
          </p>
        </div>
      )}
    </div>
  );
}
