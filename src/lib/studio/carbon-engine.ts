// Cradle-to-gate (A1–A3) embodied carbon engine. Pure and UI-free.
import type { Cell } from "./data";
import { round1 } from "./engine";

export type ConcreteSpec = "cem1" | "flyash" | "ggbs";
export type SteelSpec = "bof" | "eaf";

export const CONCRETE_SPECS: Record<ConcreteSpec, { label: string; short: string; factor: number }> = {
  cem1: { label: "Standard CEM I", short: "CEM I", factor: 320 },
  flyash: { label: "30% Fly Ash Blend", short: "30% Fly Ash", factor: 240 },
  ggbs: { label: "50% GGBS Slag Blend", short: "50% GGBS", factor: 175 },
};

export const STEEL_SPECS: Record<SteelSpec, { label: string; short: string; factor: number }> = {
  bof: { label: "Basic Oxygen Furnace (BOF) Steel", short: "BOF", factor: 1.9 },
  eaf: { label: "70% EAF Recycled Scrap Steel", short: "70% EAF", factor: 1.1 },
};

export interface CarbonInputs {
  concreteM3: number;
  steelKg: number;
  concreteSpec: ConcreteSpec;
  steelSpec: SteelSpec;
}

export interface CarbonResult {
  baselineConcreteKg: number;
  baselineSteelKg: number;
  baselineKg: number;
  proposedConcreteKg: number;
  proposedSteelKg: number;
  proposedKg: number;
  deltaKg: number;
  reductionPct: number;
}

export function carbonResult(cell: Cell, inputs: CarbonInputs): CarbonResult {
  const baselineConcreteKg = cell.concreteM3 * CONCRETE_SPECS.cem1.factor;
  const baselineSteelKg = cell.steelKg * STEEL_SPECS.bof.factor;
  const baselineKg = baselineConcreteKg + baselineSteelKg;
  const proposedConcreteKg = inputs.concreteM3 * CONCRETE_SPECS[inputs.concreteSpec].factor;
  const proposedSteelKg = inputs.steelKg * STEEL_SPECS[inputs.steelSpec].factor;
  const proposedKg = proposedConcreteKg + proposedSteelKg;
  const deltaKg = proposedKg - baselineKg;
  return {
    baselineConcreteKg,
    baselineSteelKg,
    baselineKg,
    proposedConcreteKg,
    proposedSteelKg,
    proposedKg,
    deltaKg,
    reductionPct: reductionPct(baselineKg, proposedKg),
  };
}

export function reductionPct(baselineKg: number, proposedKg: number): number {
  if (baselineKg === 0) return 0;
  return round1(-((proposedKg - baselineKg) / baselineKg) * 100);
}
