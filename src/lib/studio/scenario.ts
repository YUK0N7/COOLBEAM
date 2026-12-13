// Scenario state, presets and derived results. Pure; shared by every page and export.
import { CELLS, CELL_BY_ID, CELL_IDS, type Cell, type CellId } from "./data";
import { heatResult, riskBand, round1, type HeatResult } from "./engine";
import {
  carbonResult,
  reductionPct,
  type CarbonResult,
  type ConcreteSpec,
  type SteelSpec,
} from "./carbon-engine";

export interface CellScenario {
  canopyIncrease: number;
  coolRoofIncrease: number;
  concreteM3: number;
  steelKg: number;
  concreteSpec: ConcreteSpec;
  steelSpec: SteelSpec;
}

export type ScenarioMap = Record<CellId, CellScenario>;

export interface ScenarioState {
  activeId: CellId;
  scenarios: ScenarioMap;
}

export type PresetId = "baseline" | "quick" | "max";

export interface Preset {
  id: PresetId;
  label: string;
  canopyIncrease: number;
  coolRoofIncrease: number;
  concreteSpec: ConcreteSpec;
  steelSpec: SteelSpec;
}

export const PRESETS: Record<PresetId, Preset> = {
  baseline: { id: "baseline", label: "Baseline", canopyIncrease: 0, coolRoofIncrease: 0, concreteSpec: "cem1", steelSpec: "bof" },
  quick: { id: "quick", label: "Quick Win", canopyIncrease: 10, coolRoofIncrease: 20, concreteSpec: "flyash", steelSpec: "bof" },
  max: { id: "max", label: "Max Impact", canopyIncrease: 30, coolRoofIncrease: 50, concreteSpec: "ggbs", steelSpec: "eaf" },
};

export const PRESET_IDS: readonly PresetId[] = ["baseline", "quick", "max"];

export function presetScenario(cell: Cell, preset: Preset): CellScenario {
  return {
    canopyIncrease: preset.canopyIncrease,
    coolRoofIncrease: preset.coolRoofIncrease,
    concreteM3: cell.concreteM3,
    steelKg: cell.steelKg,
    concreteSpec: preset.concreteSpec,
    steelSpec: preset.steelSpec,
  };
}

export function applyPreset(id: PresetId): ScenarioMap {
  const preset = PRESETS[id];
  const entries = CELLS.map((cell) => [cell.id, presetScenario(cell, preset)] as const);
  return Object.fromEntries(entries) as ScenarioMap;
}

export const initialState = (): ScenarioState => ({ activeId: "B1", scenarios: applyPreset("baseline") });

function sameScenario(a: CellScenario, b: CellScenario) {
  return (
    a.canopyIncrease === b.canopyIncrease &&
    a.coolRoofIncrease === b.coolRoofIncrease &&
    a.concreteM3 === b.concreteM3 &&
    a.steelKg === b.steelKg &&
    a.concreteSpec === b.concreteSpec &&
    a.steelSpec === b.steelSpec
  );
}

export function isModified(cell: Cell, scenario: CellScenario) {
  return !sameScenario(scenario, presetScenario(cell, PRESETS.baseline));
}

export function detectPreset(scenarios: ScenarioMap): PresetId | "custom" {
  for (const id of PRESET_IDS) {
    const preset = PRESETS[id];
    if (CELLS.every((cell) => sameScenario(scenarios[cell.id], presetScenario(cell, preset)))) {
      return id;
    }
  }
  return "custom";
}

export interface CellResult {
  cell: Cell;
  scenario: CellScenario;
  heat: HeatResult;
  carbon: CarbonResult;
  modified: boolean;
}

export function cellResult(id: CellId, scenarios: ScenarioMap): CellResult {
  const cell = CELL_BY_ID[id];
  const scenario = scenarios[id];
  return {
    cell,
    scenario,
    heat: heatResult(cell, scenario.canopyIncrease, scenario.coolRoofIncrease),
    carbon: carbonResult(cell, scenario),
    modified: isModified(cell, scenario),
  };
}

export const allResults = (scenarios: ScenarioMap): CellResult[] =>
  CELL_IDS.map((id) => cellResult(id, scenarios));

export interface DistrictSummary {
  avgBaselineHei: number;
  avgProposedHei: number;
  avgDeltaHei: number;
  higherRiskBaseline: number;
  higherRiskProposed: number;
  baselineKg: number;
  proposedKg: number;
  deltaKg: number;
  reductionPct: number;
  activeScenarios: number;
}

export function districtSummary(results: CellResult[]): DistrictSummary {
  const count = results.length || 1;
  const sum = (pick: (r: CellResult) => number) => results.reduce((total, r) => total + pick(r), 0);
  const avgBaselineHei = round1(sum((r) => r.heat.baseline) / count);
  const avgProposedHei = round1(sum((r) => r.heat.proposed) / count);
  const baselineKg = sum((r) => r.carbon.baselineKg);
  const proposedKg = sum((r) => r.carbon.proposedKg);
  return {
    avgBaselineHei,
    avgProposedHei,
    avgDeltaHei: round1(avgProposedHei - avgBaselineHei),
    higherRiskBaseline: results.filter((r) => riskBand(r.heat.baseline) === "higher").length,
    higherRiskProposed: results.filter((r) => r.heat.proposedBand === "higher").length,
    baselineKg,
    proposedKg,
    deltaKg: proposedKg - baselineKg,
    reductionPct: reductionPct(baselineKg, proposedKg),
    activeScenarios: results.filter((r) => r.modified).length,
  };
}
