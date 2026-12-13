// Export builders. Use the same derived results as the UI.
import { BOUNDARY_TAG, DEMO_DISCLAIMER, EPD_NOTICE } from "./data";
import { CONCRETE_SPECS, STEEL_SPECS } from "./carbon-engine";
import { RISK_LABEL } from "./engine";
import { formatHei, formatPct, formatTonnes, signed } from "./format";
import { allResults, detectPreset, districtSummary, PRESETS, type ScenarioState } from "./scenario";

const presetLabel = (state: ScenarioState) => {
  const id = detectPreset(state.scenarios);
  return id === "custom" ? "Custom" : PRESETS[id].label;
};

export function buildExportJson(state: ScenarioState, generatedAt: string) {
  const results = allResults(state.scenarios);
  return {
    metadata: {
      application: "CoolBeam AI — Climate Decision Studio",
      generatedAt,
      preset: presetLabel(state),
      activeCell: state.activeId,
      boundary: BOUNDARY_TAG,
      disclaimer: DEMO_DISCLAIMER,
      materialNotice: EPD_NOTICE,
    },
    districtSummary: districtSummary(results),
    cells: results.map((r) => ({
      id: r.cell.id,
      name: r.cell.name,
      baseline: r.cell,
      interventions: {
        canopyIncrease: r.scenario.canopyIncrease,
        coolRoofIncrease: r.scenario.coolRoofIncrease,
      },
      materials: {
        concreteM3: r.scenario.concreteM3,
        steelKg: r.scenario.steelKg,
        concreteSpec: CONCRETE_SPECS[r.scenario.concreteSpec].label,
        steelSpec: STEEL_SPECS[r.scenario.steelSpec].label,
      },
      heat: r.heat,
      carbon: r.carbon,
      modified: r.modified,
      disclaimer: DEMO_DISCLAIMER,
    })),
  };
}

export function buildTextReport(state: ScenarioState, generatedAt: string) {
  const results = allResults(state.scenarios);
  const d = districtSummary(results);
  const rule = "─".repeat(64);
  const rows = results.map(
    (r) =>
      `${r.cell.id}  ${r.cell.name.padEnd(22)} HEI ${formatHei(r.heat.baseline).padStart(5)} → ${formatHei(r.heat.proposed).padStart(5)} (${RISK_LABEL[r.heat.proposedBand]})  |  ${formatTonnes(r.carbon.baselineKg).padStart(8)} → ${formatTonnes(r.carbon.proposedKg).padStart(8)} t CO₂e (${formatPct(r.carbon.reductionPct)}%)`,
  );
  return [
    "COOLBEAM AI — CLIMATE DECISION STUDIO",
    "Executive summary report",
    `Generated: ${generatedAt}`,
    `Preset: ${presetLabel(state)}   Active cell: ${state.activeId}   Boundary: ${BOUNDARY_TAG}`,
    rule,
    "DISTRICT SUMMARY",
    `Average HEI: baseline ${formatHei(d.avgBaselineHei)} → proposed ${formatHei(d.avgProposedHei)} (Δ ${signed(d.avgDeltaHei)} HEI)`,
    `Higher-risk cells: baseline ${d.higherRiskBaseline} / 9 → proposed ${d.higherRiskProposed} / 9`,
    `Embodied carbon (A1–A3): baseline ${formatTonnes(d.baselineKg)} t CO₂e → proposed ${formatTonnes(d.proposedKg)} t CO₂e`,
    `Net change: ${signed(d.deltaKg / 1000)} t CO₂e (${formatPct(d.reductionPct)}% reduction)`,
    `Cells modified from baseline: ${d.activeScenarios} / 9`,
    rule,
    "NEIGHBOURHOODS (baseline → proposed)",
    ...rows,
    rule,
    EPD_NOTICE,
    DEMO_DISCLAIMER,
  ].join("\n");
}
