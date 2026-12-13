import { createFileRoute } from "@tanstack/react-router";
import { ArrowRight, RotateCcw } from "lucide-react";
import { GuidanceCard } from "@/components/studio/guidance-card";
import { HeatGrid } from "@/components/studio/heat-grid";
import { DeltaBadge, PageHeader, Panel, RiskPill, ScenarioTag } from "@/components/studio/primitives";
import { useScenario } from "@/components/studio/scenario-context";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { CANOPY_MAX_INCREASE, COOL_ROOF_MAX_INCREASE } from "@/lib/studio/engine";
import { formatHei, signed } from "@/lib/studio/format";
import { pageHead } from "@/lib/studio/head";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/heat")({
  head: () =>
    pageHead(
      "Heat Intelligence — CoolBeam AI",
      "Simulate tree canopy and cool-roof interventions and compare baseline and proposed Heat Exposure Index for each neighbourhood.",
    ),
  component: HeatPage,
});

function InterventionSlider({
  label,
  value,
  max,
  effective,
  effectiveLabel,
  onChange,
}: {
  label: string;
  value: number;
  max: number;
  effective: number;
  effectiveLabel: string;
  onChange: (value: number) => void;
}) {
  return (
    <div>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="text-sm font-semibold text-foreground">{label}</p>
        <p className="tabular font-mono text-sm font-semibold text-primary">+{value} pts</p>
      </div>
      <Slider
        aria-label={label}
        className="mt-3"
        min={0}
        max={max}
        step={1}
        value={[value]}
        onValueChange={(next) => onChange(next[0] ?? 0)}
      />
      <div className="tabular mt-2 flex justify-between text-xs text-muted-foreground">
        <span>+0</span>
        <span>
          {effectiveLabel}: <span className="font-semibold text-foreground">{effective}%</span>
        </span>
        <span>+{max}</span>
      </div>
    </div>
  );
}

function HeiBars() {
  const { results, state } = useScenario();
  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-muted-foreground">
        <span className="flex items-center gap-2">
          <span aria-hidden className="h-2.5 w-5 rounded-sm bg-chart-2" /> Baseline HEI
        </span>
        <span className="flex items-center gap-2">
          <span aria-hidden className="h-2.5 w-5 rounded-sm bg-primary" /> Proposed HEI
        </span>
        <span className="flex items-center gap-2">
          <span aria-hidden className="h-3 border-l border-dashed border-foreground/50" /> Risk thresholds at 35 and 65
        </span>
      </div>
      <div className="space-y-2.5">
        {results.map((r) => (
          <div key={r.cell.id} className="grid grid-cols-[2.25rem_minmax(0,1fr)_6.5rem] items-center gap-3">
            <span className={cn("font-mono text-xs font-semibold", r.cell.id === state.activeId ? "text-primary" : "text-muted-foreground")}>
              {r.cell.id}
            </span>
            <div className="relative space-y-1 py-0.5">
              <div className="h-2.5 rounded-sm bg-chart-2" style={{ width: `${r.heat.baseline}%` }} />
              <div className="h-2.5 rounded-sm bg-primary" style={{ width: `${r.heat.proposed}%` }} />
              <span aria-hidden className="absolute inset-y-0 left-[35%] border-l border-dashed border-foreground/40" />
              <span aria-hidden className="absolute inset-y-0 left-[65%] border-l border-dashed border-foreground/40" />
            </div>
            <span className="tabular text-right font-mono text-xs text-muted-foreground">
              {formatHei(r.heat.baseline)} → <span className="font-semibold text-foreground">{formatHei(r.heat.proposed)}</span>
            </span>
          </div>
        ))}
      </div>
      <div className="mt-2 grid grid-cols-[2.25rem_minmax(0,1fr)_6.5rem] gap-3">
        <span />
        <div className="tabular relative h-4 font-mono text-[0.625rem] text-muted-foreground">
          <span className="absolute left-0">0</span>
          <span className="absolute left-[35%] -translate-x-1/2">35</span>
          <span className="absolute left-[65%] -translate-x-1/2">65</span>
          <span className="absolute right-0">100</span>
        </div>
        <span />
      </div>
    </div>
  );
}

function HeatPage() {
  const { active, updateCell, resetCell } = useScenario();
  const { cell, scenario, heat } = active;
  const indicators = [
    ["Built-up density", cell.builtUp],
    ["Impervious surface", cell.impervious],
    ["Baseline canopy", cell.canopy],
    ["Baseline cool roofs", cell.coolRoof],
  ] as const;

  return (
    <>
      <PageHeader
        step="01 / Understand & simulate"
        title="Heat Intelligence"
        tagline="Choose a neighbourhood, add tree canopy and cool roofs, and compare its Heat Exposure Index before and after."
      />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <Panel eyebrow="District heat map" title="Select a neighbourhood">
          <HeatGrid />
        </Panel>

        <Panel
          eyebrow="Active neighbourhood"
          title={`${cell.id} · ${cell.name}`}
          action={
            <Button variant="outline" size="sm" onClick={() => resetCell(cell.id)}>
              <RotateCcw />
              Reset to Baseline
            </Button>
          }
        >
          <div className="space-y-6">
            <div>
              <div className="mb-3 flex items-center gap-2">
                <ScenarioTag kind="baseline" />
                <p className="text-sm font-medium text-muted-foreground">Indicators</p>
              </div>
              <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {indicators.map(([label, value]) => (
                  <div key={label} className="rounded-lg border bg-background p-3">
                    <dt className="text-xs leading-snug text-muted-foreground">{label}</dt>
                    <dd className="tabular mt-1.5 font-display text-2xl font-medium leading-none text-foreground">{value}%</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div>
              <div className="mb-4 flex items-center gap-2">
                <ScenarioTag kind="proposed" />
                <p className="text-sm font-medium text-muted-foreground">Interventions</p>
              </div>
              <div className="space-y-6">
                <InterventionSlider
                  label="Tree canopy increase"
                  value={scenario.canopyIncrease}
                  max={CANOPY_MAX_INCREASE}
                  effective={heat.effectiveCanopy}
                  effectiveLabel="Effective canopy"
                  onChange={(value) => updateCell(cell.id, { canopyIncrease: value })}
                />
                <InterventionSlider
                  label="Cool-roof increase"
                  value={scenario.coolRoofIncrease}
                  max={COOL_ROOF_MAX_INCREASE}
                  effective={heat.effectiveCoolRoof}
                  effectiveLabel="Effective cool roofs"
                  onChange={(value) => updateCell(cell.id, { coolRoofIncrease: value })}
                />
              </div>
            </div>

            <div className="grid items-stretch gap-3 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
              <div className="rounded-lg border bg-background p-4">
                <ScenarioTag kind="baseline" />
                <p className="tabular mt-3 font-display text-4xl font-medium leading-none text-foreground">{formatHei(heat.baseline)}</p>
                <p className="mt-1 text-xs text-muted-foreground">Baseline HEI</p>
                <RiskPill band={heat.baselineBand} className="mt-3" />
              </div>
              <div className="flex flex-row items-center justify-center gap-2 sm:flex-col">
                <ArrowRight className="size-5 rotate-90 text-muted-foreground sm:rotate-0" />
                <DeltaBadge value={`Δ ${signed(heat.delta)} HEI`} good={heat.delta === 0 ? null : heat.delta < 0} />
              </div>
              <div className="rounded-lg border border-primary/40 bg-secondary p-4">
                <ScenarioTag kind="proposed" />
                <p className="tabular mt-3 font-display text-4xl font-medium leading-none text-foreground">{formatHei(heat.proposed)}</p>
                <p className="mt-1 text-xs text-muted-foreground">Proposed HEI</p>
                <RiskPill band={heat.proposedBand} className="mt-3" />
              </div>
            </div>
          </div>
        </Panel>
      </div>

      <Panel
        eyebrow="District comparison"
        title="Baseline and proposed HEI, all nine cells"
        description="Bars run on a 0–100 index scale. Shorter is better."
      >
        <HeiBars />
      </Panel>

      <GuidanceCard />
    </>
  );
}
