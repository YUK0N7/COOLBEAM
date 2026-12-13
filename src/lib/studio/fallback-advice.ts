// Deterministic offline guidance. No network; uses the same engines as the UI.
import type { Advice, Recommendation } from "./advice";
import { CELL_BY_ID } from "./data";
import { carbonResult, CONCRETE_SPECS, STEEL_SPECS } from "./carbon-engine";
import { heatResult, RISK_LABEL } from "./engine";
import { formatHei, formatPct, formatTonnes } from "./format";
import { allResults, cellResult, districtSummary, type ScenarioState } from "./scenario";

type Draft = Omit<Recommendation, "priority">;

export function fallbackAdvice(state: ScenarioState): Advice {
  const r = cellResult(state.activeId, state.scenarios);
  const results = allResults(state.scenarios);
  const district = districtSummary(results);
  const cell = CELL_BY_ID[state.activeId];
  const { scenario, heat, carbon } = r;
  const drafts: Draft[] = [];

  if (cell.canopy < 20 || heat.effectiveCanopy < 30) {
    const more = heatResult(cell, Math.min(50, scenario.canopyIncrease + 20), scenario.coolRoofIncrease);
    drafts.push({
      issue: `Tree canopy in ${cell.id} is low: ${cell.canopy}% at baseline and ${heat.effectiveCanopy}% in the current plan.`,
      action: "Raise the tree canopy slider by a further 20 points through street trees, pocket parks and planted setbacks.",
      benefit: `Proposed HEI would move from ${formatHei(heat.proposed)} to ${formatHei(more.proposed)} (${RISK_LABEL[more.proposedBand].toLowerCase()}).`,
      tradeoff: "Trees need rooting space, irrigation in early years and coordination with underground utilities.",
    });
  }

  if (cell.impervious > 70) {
    drafts.push({
      issue: `Impervious surface covers ${cell.impervious}% of ${cell.id}, a major driver of its Heat Exposure Index.`,
      action: "Pair canopy planting with cool-roof coverage, since impervious cover is fixed in this demo model.",
      benefit: `Each extra 10 cool-roof points lowers HEI by 1.5; each extra 10 canopy points lowers it by 2.0.`,
      tradeoff: "Roof works depend on building owners and on roof condition surveys before coatings are applied.",
    });
  }

  const meanProposed = district.proposedKg / results.length;
  if (scenario.concreteSpec === "cem1" || carbon.proposedKg > meanProposed) {
    const better = carbonResult(cell, { ...scenario, concreteSpec: "ggbs" });
    if (scenario.concreteSpec !== "ggbs") {
      drafts.push({
        issue: `${cell.id} carries ${formatTonnes(carbon.proposedKg)} t CO₂e of A1–A3 embodied carbon with ${CONCRETE_SPECS[scenario.concreteSpec].short} concrete.`,
        action: "Test the 50% GGBS slag blend for structural concrete in the Carbon Optimizer.",
        benefit: `Proposed carbon would fall to ${formatTonnes(better.proposedKg)} t CO₂e, a ${formatPct(better.reductionPct)}% reduction against baseline.`,
        tradeoff: "Slower early strength gain can lengthen curing; supply and mix design need structural verification and verified EPDs.",
      });
    }
  }

  if (scenario.steelSpec === "bof") {
    const better = carbonResult(cell, { ...scenario, steelSpec: "eaf" });
    drafts.push({
      issue: `Steel in ${cell.id} is specified as ${STEEL_SPECS.bof.short}, the highest-carbon option in this studio.`,
      action: "Compare 70% EAF recycled scrap steel for reinforcing and structural sections.",
      benefit: `Proposed carbon would fall to ${formatTonnes(better.proposedKg)} t CO₂e, a ${formatPct(better.reductionPct)}% reduction against baseline.`,
      tradeoff: "Availability of certified recycled steel varies; grades and traceability need structural verification and verified EPDs.",
    });
  }

  if (heat.effectiveCoolRoof < 50) {
    const more = heatResult(cell, scenario.canopyIncrease, Math.min(100, scenario.coolRoofIncrease + 30));
    drafts.push({
      issue: `Cool roofs cover ${heat.effectiveCoolRoof}% of roof area in ${cell.id} in the current plan.`,
      action: "Raise the cool-roof slider by a further 30 points, starting with large flat roofs.",
      benefit: `Proposed HEI would move from ${formatHei(heat.proposed)} to ${formatHei(more.proposed)}.`,
      tradeoff: "Reflective roofs need periodic cleaning to stay effective and may affect neighbouring glare.",
    });
  }

  drafts.push(
    {
      issue: "The current plan has no further rule triggers for this neighbourhood.",
      action: "Compare this neighbourhood with the rest of the grid in the trade-off matrix before finalising.",
      benefit: `District average HEI is ${formatHei(district.avgProposedHei)} with ${district.higherRiskProposed} of 9 cells in the higher-risk band.`,
      tradeoff: "District-wide gains depend on applying interventions beyond a single neighbourhood.",
    },
    {
      issue: "Scenario values are illustrative and have not been checked against site surveys.",
      action: "Replace demo quantities with measured canopy, roof and material takeoff data.",
      benefit: "Decisions rest on verified inputs rather than illustrative ones.",
      tradeoff: "Collecting and validating survey data takes time before results can be relied on.",
    },
    {
      issue: "Material choices are compared at the A1–A3 cradle-to-gate boundary only.",
      action: "Request verified EPDs from suppliers for every shortlisted specification.",
      benefit: "Carbon comparisons reflect the products that would actually be supplied.",
      tradeoff: "EPD availability differs by supplier and region.",
    },
  );

  const recommendations = drafts.slice(0, 3).map((draft, index) => ({ priority: index + 1, ...draft }));

  return {
    summary: `${cell.id} ${cell.name} sits at HEI ${formatHei(heat.proposed)} (${RISK_LABEL[heat.proposedBand].toLowerCase()}) against a baseline of ${formatHei(heat.baseline)}, with ${formatTonnes(carbon.proposedKg)} t CO₂e of A1–A3 embodied carbon (${formatPct(carbon.reductionPct)}% below baseline).`,
    recommendations,
    limitations:
      "HEI is a dimensionless index built from four land-cover inputs. Carbon covers A1–A3 structural concrete and steel only. All figures are illustrative demo data and unverified.",
  };
}
