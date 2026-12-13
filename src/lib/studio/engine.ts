// Heat Exposure Index engine. Pure and UI-free.
// HEI = 0.35*builtUp + 0.30*impervious + 0.20*(100 - canopy) + 0.15*(100 - coolRoof)
import type { Cell } from "./data";

export type RiskBand = "lower" | "moderate" | "higher";

export const CANOPY_MAX_INCREASE = 50;
export const COOL_ROOF_MAX_INCREASE = 100;

export const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

export const round1 = (value: number) => Math.round(value * 10) / 10;

export interface HeiInputs {
  builtUp: number;
  impervious: number;
  canopy: number;
  coolRoof: number;
}

export function computeHei({ builtUp, impervious, canopy, coolRoof }: HeiInputs): number {
  // Integer weights keep .x5 values exact before rounding to one decimal.
  const scaled = 35 * builtUp + 30 * impervious + 20 * (100 - canopy) + 15 * (100 - coolRoof);
  return Math.round(scaled / 10) / 10;
}

export function riskBand(hei: number): RiskBand {
  if (hei < 35) return "lower";
  if (hei < 65) return "moderate";
  return "higher";
}

export const RISK_LABEL: Record<RiskBand, string> = {
  lower: "Lower risk",
  moderate: "Moderate risk",
  higher: "Higher risk",
};

export interface HeatResult {
  effectiveCanopy: number;
  effectiveCoolRoof: number;
  baseline: number;
  proposed: number;
  delta: number;
  baselineBand: RiskBand;
  proposedBand: RiskBand;
}

export function heatResult(cell: Cell, canopyIncrease: number, coolRoofIncrease: number): HeatResult {
  const effectiveCanopy = clamp(cell.canopy + clamp(canopyIncrease, 0, CANOPY_MAX_INCREASE), 0, 100);
  const effectiveCoolRoof = clamp(
    cell.coolRoof + clamp(coolRoofIncrease, 0, COOL_ROOF_MAX_INCREASE),
    0,
    100,
  );
  const baseline = computeHei(cell);
  const proposed = computeHei({
    builtUp: cell.builtUp,
    impervious: cell.impervious,
    canopy: effectiveCanopy,
    coolRoof: effectiveCoolRoof,
  });
  return {
    effectiveCanopy,
    effectiveCoolRoof,
    baseline,
    proposed,
    delta: round1(proposed - baseline),
    baselineBand: riskBand(baseline),
    proposedBand: riskBand(proposed),
  };
}
