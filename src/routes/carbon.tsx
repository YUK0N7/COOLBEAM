import { createFileRoute } from "@tanstack/react-router";
import { RotateCcw } from "lucide-react";
import { DeltaBadge, KpiCard, PageHeader, Panel, ScenarioTag } from "@/components/studio/primitives";
import { useScenario } from "@/components/studio/scenario-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CONCRETE_SPECS, STEEL_SPECS, reductionPct, type ConcreteSpec, type SteelSpec } from "@/lib/studio/carbon-engine";
import { CELLS, EPD_NOTICE, type CellId } from "@/lib/studio/data";
import { formatInt, formatKg, formatPct, formatTonnes, signedKg, signedTonnes } from "@/lib/studio/format";
import { pageHead } from "@/lib/studio/head";

export const Route = createFileRoute("/carbon")({
  head: () =>
    pageHead(
      "Carbon Optimizer — CoolBeam AI",
      "Compare baseline and proposed A1–A3 embodied carbon for structural concrete and steel in each neighbourhood.",
    ),
  component: CarbonPage,
});

const parseQuantity = (raw: string) => {
  const value = Number(raw);
  return Number.isFinite(value) && value > 0 ? value : 0;
};

function CarbonBars({ baselineKg, proposedKg }: { baselineKg: number; proposedKg: number }) {
  const max = Math.max(baselineKg, proposedKg, 1);
  const ticks = [0, 0.25, 0.5, 0.75, 1];
  const rows = [
    { kind: "baseline" as const, kg: baselineKg, bar: "bg-chart-2" },
    { kind: "proposed" as const, kg: proposedKg, bar: "bg-primary" },
  ];
  return (
    <div className="grid grid-cols-[5.5rem_minmax(0,1fr)] gap-x-4 sm:grid-cols-[5.5rem_minmax(0,1fr)_8.5rem]">
      {rows.map((row) => (
        <div key={row.kind} className="col-span-full grid grid-cols-subgrid items-center gap-y-1 py-2.5">
          <ScenarioTag kind={row.kind} className="justify-self-start" />
          <div className="relative h-9 rounded-md bg-muted">
            {ticks.slice(1, -1).map((t) => (
              <span key={t} aria-hidden className="absolute inset-y-0 border-l border-border" style={{ left: `${t * 100}%` }} />
            ))}
            <div className={`relative h-full rounded-md ${row.bar}`} style={{ width: `${(row.kg / max) * 100}%` }} />
          </div>
          <span className="tabular col-start-2 font-mono text-sm font-semibold text-foreground sm:col-start-3 sm:text-right">
            {formatTonnes(row.kg)} t CO₂e
          </span>
        </div>
      ))}
      <div className="tabular relative col-start-2 mt-1 h-4 font-mono text-[0.625rem] text-muted-foreground">
        {ticks.map((t) => (
          <span
            key={t}
            className="absolute"
            style={t === 1 ? { right: 0 } : { left: `${t * 100}%`, transform: t === 0 ? "none" : "translateX(-50%)" }}
          >
            {formatInt((max * t) / 1000)}
          </span>
        ))}
      </div>
      <p className="col-start-2 mt-1 text-xs text-muted-foreground">Scale in tonnes CO₂e (A1–A3). Shorter is better.</p>
    </div>
  );
}

function CarbonPage() {
  const { active, setActive, updateCell, resetCell } = useScenario();
  const { cell, scenario, carbon } = active;
  const rows = [
    { name: "Concrete", base: carbon.baselineConcreteKg, prop: carbon.proposedConcreteKg },
    { name: "Steel", base: carbon.baselineSteelKg, prop: carbon.proposedSteelKg },
    { name: "Cell total", base: carbon.baselineKg, prop: carbon.proposedKg },
  ];

  return (
    <>
      <PageHeader
        step="02 / Specify & compare"
        title="Carbon Optimizer"
        tagline="Adjust the material takeoff and structural specification, then compare proposed embodied carbon with the baseline."
      />

      <div className="grid gap-6 xl:grid-cols-2">
        <Panel
          eyebrow="Material takeoff"
          title={`${cell.id} · ${cell.name}`}
          action={
            <Button variant="outline" size="sm" onClick={() => resetCell(cell.id)}>
              <RotateCcw />
              Reset cell scenario
            </Button>
          }
        >
          <div className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="cell">Active cell</Label>
              <Select value={cell.id} onValueChange={(value) => setActive(value as CellId)}>
                <SelectTrigger id="cell" className="h-10">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CELLS.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.id} · {c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="concrete">Concrete volume (m³)</Label>
                <Input
                  id="concrete"
                  type="number"
                  min={0}
                  inputMode="decimal"
                  className="tabular h-10"
                  value={scenario.concreteM3}
                  onChange={(e) => updateCell(cell.id, { concreteM3: parseQuantity(e.target.value) })}
                />
                <p className="tabular text-xs text-muted-foreground">Baseline: {formatInt(cell.concreteM3)} m³</p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="steel">Steel mass (kg)</Label>
                <Input
                  id="steel"
                  type="number"
                  min={0}
                  inputMode="decimal"
                  className="tabular h-10"
                  value={scenario.steelKg}
                  onChange={(e) => updateCell(cell.id, { steelKg: parseQuantity(e.target.value) })}
                />
                <p className="tabular text-xs text-muted-foreground">Baseline: {formatInt(cell.steelKg)} kg</p>
              </div>
            </div>
          </div>
        </Panel>

        <Panel eyebrow="Structural specification" title="Concrete and steel" note={EPD_NOTICE}>
          <div className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="concrete-spec">Concrete specification</Label>
              <Select value={scenario.concreteSpec} onValueChange={(value) => updateCell(cell.id, { concreteSpec: value as ConcreteSpec })}>
                <SelectTrigger id="concrete-spec" className="h-10">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {(Object.keys(CONCRETE_SPECS) as ConcreteSpec[]).map((key) => (
                    <SelectItem key={key} value={key}>
                      {CONCRETE_SPECS[key].short} · {CONCRETE_SPECS[key].factor} kg CO₂e/m³
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="steel-spec">Steel specification</Label>
              <Select value={scenario.steelSpec} onValueChange={(value) => updateCell(cell.id, { steelSpec: value as SteelSpec })}>
                <SelectTrigger id="steel-spec" className="h-10">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {(Object.keys(STEEL_SPECS) as SteelSpec[]).map((key) => (
                    <SelectItem key={key} value={key}>
                      {STEEL_SPECS[key].short} · {STEEL_SPECS[key].factor.toFixed(2)} kg CO₂e/kg
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </Panel>
      </div>

      <section aria-label="Embodied carbon KPIs" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="Baseline carbon" tag="baseline" value={formatTonnes(carbon.baselineKg)} unit="t CO₂e" sub={`${formatKg(carbon.baselineKg)} kg CO₂e`} />
        <KpiCard label="Proposed carbon" tag="proposed" value={formatTonnes(carbon.proposedKg)} unit="t CO₂e" sub={`${formatKg(carbon.proposedKg)} kg CO₂e`} />
        <KpiCard label="Net carbon delta" tag="neutral" tagLabel="Change" value={signedTonnes(carbon.deltaKg)} unit="t CO₂e" sub={`${signedKg(carbon.deltaKg)} kg CO₂e`} />
        <KpiCard label="Scenario reduction" tag="neutral" tagLabel="Change" value={`${formatPct(carbon.reductionPct)}%`} unit="proposed vs baseline" />
      </section>

      <div className="grid gap-6">
        <Panel eyebrow="Visual comparison" title="Baseline vs proposed carbon" description={`${cell.id} · ${cell.name}`}>
          <CarbonBars baselineKg={carbon.baselineKg} proposedKg={carbon.proposedKg} />
        </Panel>

        <Panel eyebrow="Breakdown" title="Embodied carbon by material" note={EPD_NOTICE}>
          <div className="overflow-x-auto">
            <table className="tabular w-full min-w-[30rem] text-sm">
              <thead>
                <tr className="border-b text-left">
                  <th scope="col" className="pb-3 pr-4 text-xs font-semibold text-muted-foreground">Material</th>
                  <th scope="col" className="pb-3 pr-4 text-right"><ScenarioTag kind="baseline" /></th>
                  <th scope="col" className="pb-3 pr-4 text-right"><ScenarioTag kind="proposed" /></th>
                  <th scope="col" className="pb-3 text-right text-xs font-semibold text-muted-foreground">Change</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row, index) => {
                  const delta = row.prop - row.base;
                  const last = index === rows.length - 1;
                  return (
                    <tr key={row.name} className={last ? "font-semibold" : "border-b"}>
                      <th scope="row" className="py-3.5 pr-4 text-left font-medium text-foreground">{row.name}</th>
                      <td className="py-3.5 pr-4 text-right font-mono text-muted-foreground">{formatKg(row.base)}</td>
                      <td className="py-3.5 pr-4 text-right font-mono text-foreground">{formatKg(row.prop)}</td>
                      <td className="py-3.5 text-right">
                        <span className="mr-2 font-mono text-muted-foreground">{signedKg(delta)}</span>
                        <DeltaBadge value={`${formatPct(reductionPct(row.base, row.prop))}%`} good={delta === 0 ? null : delta < 0} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-xs text-muted-foreground">All values in kg CO₂e. Badge shows reduction against baseline.</p>
        </Panel>
      </div>
    </>
  );
}
