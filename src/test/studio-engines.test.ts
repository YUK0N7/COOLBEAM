import { describe, expect, it } from "vitest";
import { CELL_BY_ID } from "@/lib/studio/data";
import { computeHei, heatResult, riskBand } from "@/lib/studio/engine";
import { carbonResult } from "@/lib/studio/carbon-engine";
import { applyPreset, detectPreset, allResults, districtSummary } from "@/lib/studio/scenario";

describe("Heat Exposure Index", () => {
  it("follows 0.35 built-up + 0.30 impervious + 0.20 (100 - canopy) + 0.15 (100 - cool roof)", () => {
    expect(computeHei(CELL_BY_ID.A1)).toBe(89.3);
    expect(computeHei(CELL_BY_ID.C3)).toBe(45.3);
  });

  it("classifies risk bands at 35 and 65", () => {
    expect(riskBand(34.9)).toBe("lower");
    expect(riskBand(35)).toBe("moderate");
    expect(riskBand(64.9)).toBe("moderate");
    expect(riskBand(65)).toBe("higher");
  });

  it("caps interventions at +50 canopy and +100 cool roof, and effective values at 100%", () => {
    const r = heatResult(CELL_BY_ID.C3, 80, 150);
    expect(r.effectiveCanopy).toBe(100);
    expect(r.effectiveCoolRoof).toBe(100);
    expect(heatResult(CELL_BY_ID.A1, 80, 0).effectiveCanopy).toBe(55);
  });
});

describe("Embodied carbon (A1–A3)", () => {
  it("computes baseline from baseline quantities with CEM I and BOF", () => {
    const r = carbonResult(CELL_BY_ID.A1, { concreteM3: 1, steelKg: 1, concreteSpec: "ggbs", steelSpec: "eaf" });
    expect(r.baselineKg).toBe(14500 * 320 + 1120000 * 1.9);
  });

  it("computes proposed carbon, delta and percentage reduction", () => {
    const r = carbonResult(CELL_BY_ID.A1, { concreteM3: 14500, steelKg: 1120000, concreteSpec: "ggbs", steelSpec: "eaf" });
    expect(r.proposedKg).toBeCloseTo(14500 * 175 + 1120000 * 1.1, 3);
    expect(r.deltaKg).toBeCloseTo(-2998500, 3);
    expect(r.reductionPct).toBe(44.3);
  });
});

describe("Presets", () => {
  it("Quick Win applies +10 canopy, +20 cool roof and fly ash to every cell", () => {
    const scenarios = applyPreset("quick");
    expect(detectPreset(scenarios)).toBe("quick");
    expect(heatResult(CELL_BY_ID.A1, scenarios.A1.canopyIncrease, scenarios.A1.coolRoofIncrease).proposed).toBe(84.3);
    expect(scenarios.C3.concreteSpec).toBe("flyash");
    expect(scenarios.C3.steelSpec).toBe("bof");
  });

  it("reports Custom after a manual change and counts modified cells", () => {
    const scenarios = applyPreset("baseline");
    expect(districtSummary(allResults(scenarios)).activeScenarios).toBe(0);
    scenarios.B2 = { ...scenarios.B2, canopyIncrease: 5 };
    expect(detectPreset(scenarios)).toBe("custom");
    expect(districtSummary(allResults(scenarios)).activeScenarios).toBe(1);
  });
});
