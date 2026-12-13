// Shared guidance types, schema and scenario context. Client-safe.
import { z } from "zod";
import { CONCRETE_SPECS, STEEL_SPECS } from "./carbon-engine";
import { allResults, cellResult, districtSummary, type ScenarioState } from "./scenario";

export const recommendationSchema = z.object({
  priority: z.number().int(),
  issue: z.string().min(1),
  action: z.string().min(1),
  benefit: z.string().min(1),
  tradeoff: z.string().min(1),
});

export const adviceSchema = z.object({
  summary: z.string().min(1),
  recommendations: z.array(recommendationSchema).length(3),
  limitations: z.string().min(1),
});

export type Recommendation = z.infer<typeof recommendationSchema>;
export type Advice = z.infer<typeof adviceSchema>;
export type AdviceSource = "ai" | "rule";

export const adviceContextSchema = z.object({
  cell: z.object({
    id: z.string().max(4),
    name: z.string().max(60),
    builtUp: z.number(),
    impervious: z.number(),
    baselineCanopy: z.number(),
    proposedCanopy: z.number(),
    baselineCoolRoof: z.number(),
    proposedCoolRoof: z.number(),
    baselineHei: z.number(),
    proposedHei: z.number(),
    baselineRisk: z.string().max(20),
    proposedRisk: z.string().max(20),
    concreteSpec: z.string().max(40),
    steelSpec: z.string().max(60),
    baselineCarbonT: z.number(),
    proposedCarbonT: z.number(),
    carbonReductionPct: z.number(),
  }),
  district: z.object({
    avgBaselineHei: z.number(),
    avgProposedHei: z.number(),
    higherRiskCells: z.number(),
    baselineCarbonT: z.number(),
    proposedCarbonT: z.number(),
    carbonReductionPct: z.number(),
  }),
});

export type AdviceContext = z.infer<typeof adviceContextSchema>;

export type AdviceResponse = { ok: true; advice: Advice } | { ok: false };

const t = (kg: number) => Math.round(kg / 100) / 10;

export function buildAdviceContext(state: ScenarioState): AdviceContext {
  const r = cellResult(state.activeId, state.scenarios);
  const d = districtSummary(allResults(state.scenarios));
  return {
    cell: {
      id: r.cell.id,
      name: r.cell.name,
      builtUp: r.cell.builtUp,
      impervious: r.cell.impervious,
      baselineCanopy: r.cell.canopy,
      proposedCanopy: r.heat.effectiveCanopy,
      baselineCoolRoof: r.cell.coolRoof,
      proposedCoolRoof: r.heat.effectiveCoolRoof,
      baselineHei: r.heat.baseline,
      proposedHei: r.heat.proposed,
      baselineRisk: r.heat.baselineBand,
      proposedRisk: r.heat.proposedBand,
      concreteSpec: CONCRETE_SPECS[r.scenario.concreteSpec].label,
      steelSpec: STEEL_SPECS[r.scenario.steelSpec].label,
      baselineCarbonT: t(r.carbon.baselineKg),
      proposedCarbonT: t(r.carbon.proposedKg),
      carbonReductionPct: r.carbon.reductionPct,
    },
    district: {
      avgBaselineHei: d.avgBaselineHei,
      avgProposedHei: d.avgProposedHei,
      higherRiskCells: d.higherRiskProposed,
      baselineCarbonT: t(d.baselineKg),
      proposedCarbonT: t(d.proposedKg),
      carbonReductionPct: d.reductionPct,
    },
  };
}

// Guardrail: guidance must never mention temperature units or money.
export const FORBIDDEN_LANGUAGE = /°|\bcelsius\b|\bfahrenheit\b|\bdegrees?\b|[$€£]|\bcosts?\b|\bpayback\b|\bcapex\b|\bbudget\b/i;
