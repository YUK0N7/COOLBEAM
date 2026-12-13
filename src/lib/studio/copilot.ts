// Rule-based copilot. Answers only from live scenario data; never AI-generated.
import { CELLS } from "./data";
import { CONCRETE_SPECS, STEEL_SPECS } from "./carbon-engine";
import { computeHei, clamp, round1, RISK_LABEL } from "./engine";
import { formatHei, formatPct, formatTonnes, signed } from "./format";
import { allResults, districtSummary, type CellResult, type ScenarioState } from "./scenario";

export const QUICK_PROMPTS = [
  "Which cell has the highest heat risk?",
  "How much carbon can GGBS save across the district?",
  "What is the impact of a 30% cool roof increase?",
] as const;

export interface CopilotAnswer {
  title: string;
  lines: string[];
}

const by = (results: CellResult[], pick: (r: CellResult) => number, dir: 1 | -1) =>
  [...results].sort((a, b) => dir * (pick(b) - pick(a)))[0];

export function answerQuery(query: string, state: ScenarioState): CopilotAnswer {
  const q = query.toLowerCase();
  const results = allResults(state.scenarios);
  const district = districtSummary(results);
  const number = Number(q.match(/(\d+(?:\.\d+)?)/)?.[1] ?? Number.NaN);

  if (/°|celsius|fahrenheit|temperature|degree|cost|price|budget|payback|[$€£]/.test(q)) {
    return {
      title: "Outside this studio's scope",
      lines: [
        "This studio reports heat only as the dimensionless Heat Exposure Index (HEI) and carbon only as A1–A3 embodied carbon.",
        "Try asking about HEI, risk bands, canopy, cool roofs or material carbon.",
      ],
    };
  }

  const savings = (label: string, proposedKg: number, baseKg: number) => ({
    title: `District-wide ${label}`,
    lines: [
      `Baseline: ${formatTonnes(baseKg)} t CO₂e. With ${label} everywhere: ${formatTonnes(proposedKg)} t CO₂e.`,
      `Potential change: ${signed((proposedKg - baseKg) / 1000)} t CO₂e (${formatPct(baseKg === 0 ? 0 : ((baseKg - proposedKg) / baseKg) * 100)}% lower), using current takeoff quantities.`,
      "Material substitutions require structural verification and verified EPDs. Proposed changes are not achieved reductions.",
    ],
  });

  const concreteBase = results.reduce((s, r) => s + r.carbon.baselineConcreteKg, 0);
  const steelBase = results.reduce((s, r) => s + r.carbon.baselineSteelKg, 0);
  if (/ggbs|slag/.test(q)) {
    return savings("50% GGBS concrete", results.reduce((s, r) => s + r.scenario.concreteM3 * CONCRETE_SPECS.ggbs.factor, 0), concreteBase);
  }
  if (/fly\s?ash/.test(q)) {
    return savings("30% fly ash concrete", results.reduce((s, r) => s + r.scenario.concreteM3 * CONCRETE_SPECS.flyash.factor, 0), concreteBase);
  }
  if (/eaf|recycled|scrap/.test(q)) {
    return savings("70% EAF steel", results.reduce((s, r) => s + r.scenario.steelKg * STEEL_SPECS.eaf.factor, 0), steelBase);
  }

  const whatIf = (kind: "coolRoof" | "canopy", points: number) => {
    const max = kind === "coolRoof" ? 100 : 50;
    const inc = clamp(points, 0, max);
    const rows = CELLS.map((cell) => {
      const base = computeHei(cell);
      const next = computeHei({
        ...cell,
        canopy: kind === "canopy" ? clamp(cell.canopy + inc, 0, 100) : cell.canopy,
        coolRoof: kind === "coolRoof" ? clamp(cell.coolRoof + inc, 0, 100) : cell.coolRoof,
      });
      return { cell, base, next };
    });
    const avgBase = round1(rows.reduce((s, r) => s + r.base, 0) / rows.length);
    const avgNext = round1(rows.reduce((s, r) => s + r.next, 0) / rows.length);
    const active = rows.find((r) => r.cell.id === state.activeId);
    const name = kind === "coolRoof" ? "cool-roof" : "tree canopy";
    return {
      title: `+${inc} point ${name} increase, applied to baseline`,
      lines: [
        `District average HEI: ${formatHei(avgBase)} → ${formatHei(avgNext)} (Δ ${signed(round1(avgNext - avgBase))} HEI).`,
        ...(active
          ? [`${active.cell.id} ${active.cell.name}: ${formatHei(active.base)} → ${formatHei(active.next)} (Δ ${signed(round1(active.next - active.base))} HEI).`]
          : []),
        `Higher-risk cells: ${rows.filter((r) => r.base >= 65).length} → ${rows.filter((r) => r.next >= 65).length} of 9.`,
      ],
    };
  };
  if (/cool.?roof|roof/.test(q)) return whatIf("coolRoof", Number.isNaN(number) ? 30 : number);
  if (/canopy|tree|green/.test(q)) return whatIf("canopy", Number.isNaN(number) ? 20 : number);

  const lowest = /lowest|least|coolest|best|safest/.test(q);
  if (/carbon|co2|co₂|embodied|emission/.test(q)) {
    if (/highest|most|largest|biggest|worst|lowest|least|smallest|best/.test(q)) {
      const r = by(results, (x) => x.carbon.proposedKg, lowest || /smallest/.test(q) ? -1 : 1);
      if (r) {
        return {
          title: `${lowest || /smallest/.test(q) ? "Lowest" : "Highest"} proposed embodied carbon`,
          lines: [`${r.cell.id} ${r.cell.name}: ${formatTonnes(r.carbon.proposedKg)} t CO₂e proposed (baseline ${formatTonnes(r.carbon.baselineKg)} t CO₂e, ${formatPct(r.carbon.reductionPct)}% reduction).`],
        };
      }
    }
    return {
      title: "District embodied carbon (A1–A3)",
      lines: [
        `Baseline: ${formatTonnes(district.baselineKg)} t CO₂e. Proposed: ${formatTonnes(district.proposedKg)} t CO₂e.`,
        `Net change: ${signed(district.deltaKg / 1000)} t CO₂e (${formatPct(district.reductionPct)}% reduction).`,
      ],
    };
  }

  if (/average|mean|district|overall|summary/.test(q)) {
    return {
      title: "District heat summary",
      lines: [
        `Average HEI: baseline ${formatHei(district.avgBaselineHei)} → proposed ${formatHei(district.avgProposedHei)} (Δ ${signed(district.avgDeltaHei)} HEI).`,
        `Higher-risk cells: ${district.higherRiskBaseline} at baseline, ${district.higherRiskProposed} in the proposed plan.`,
      ],
    };
  }

  if (/heat|hei|risk|hot|exposure|highest|lowest|worst|best/.test(q)) {
    const r = by(results, (x) => x.heat.proposed, lowest ? -1 : 1);
    if (r) {
      return {
        title: `${lowest ? "Lowest" : "Highest"} heat exposure`,
        lines: [
          `${r.cell.id} ${r.cell.name}: proposed HEI ${formatHei(r.heat.proposed)} (${RISK_LABEL[r.heat.proposedBand]}).`,
          `Baseline HEI ${formatHei(r.heat.baseline)}, Δ ${signed(r.heat.delta)} HEI in the current plan.`,
        ],
      };
    }
  }

  return {
    title: "I can answer from the live scenario",
    lines: [
      "Ask about the highest or lowest heat risk, district averages, embodied carbon totals, GGBS, fly ash or EAF savings, or a canopy or cool-roof increase.",
    ],
  };
}
