/** Size chart for Dress Materials & Fabrics (not Plain Sarees). */

export type SizeKey = "XS" | "S" | "M" | "L" | "XL";

export type SizeRow = {
  size: SizeKey;
  bust: number;
  toFitBust: number;
  toFitWaist: number;
  waist: number;
  acrossShoulder: number;
  toFitHip: number;
};

export const SIZE_CHART: SizeRow[] = [
  { size: "XS", bust: 26.0, toFitBust: 32.0, toFitWaist: 32.0, waist: 26.0, acrossShoulder: 13.0, toFitHip: 34.0 },
  { size: "S", bust: 27.0, toFitBust: 34.0, toFitWaist: 34.0, waist: 27.0, acrossShoulder: 13.5, toFitHip: 36.0 },
  { size: "M", bust: 29.0, toFitBust: 36.0, toFitWaist: 36.0, waist: 29.0, acrossShoulder: 14.0, toFitHip: 38.0 },
  { size: "L", bust: 31.0, toFitBust: 38.0, toFitWaist: 38.0, waist: 31.0, acrossShoulder: 14.5, toFitHip: 40.0 },
  { size: "XL", bust: 33.5, toFitBust: 40.0, toFitWaist: 40.0, waist: 33.5, acrossShoulder: 15.0, toFitHip: 42.0 },
];

/** Extended body measurements (Across Shoulder / To Fit Bust / Waist / Hip) */
export const BODY_MEASUREMENTS = [
  { acrossShoulder: 13.0, toFitBust: 32.0, toFitWaist: 32.0, toFitHip: 34.0 },
  { acrossShoulder: 13.5, toFitBust: 34.0, toFitWaist: 34.0, toFitHip: 36.0 },
  { acrossShoulder: 14.0, toFitBust: 36.0, toFitWaist: 36.0, toFitHip: 38.0 },
  { acrossShoulder: 14.5, toFitBust: 38.0, toFitWaist: 38.0, toFitHip: 40.0 },
  { acrossShoulder: 15.0, toFitBust: 40.0, toFitWaist: 40.0, toFitHip: 42.0 },
  { acrossShoulder: 15.5, toFitBust: 42.0, toFitWaist: 42.0, toFitHip: 44.0 },
  { acrossShoulder: 16.5, toFitBust: 44.5, toFitWaist: 42.0, toFitHip: 46.0 },
  { acrossShoulder: 17.0, toFitBust: 46.5, toFitWaist: 44.0, toFitHip: 48.0 },
  { acrossShoulder: 17.5, toFitBust: 48.5, toFitWaist: 46.0, toFitHip: 50.0 },
  { acrossShoulder: 18.0, toFitBust: 50.5, toFitWaist: 48.0, toFitHip: 52.0 },
];

export const SIZES: SizeKey[] = ["XS", "S", "M", "L", "XL"];

export function needsSize(category: string): boolean {
  return category === "Dress Materials" || category === "Fabrics";
}

export function fmtIn(n: number): string {
  return n.toFixed(1);
}
