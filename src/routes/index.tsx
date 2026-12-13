import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { HeatGrid, MiniHeatMatrix } from "@/components/studio/heat-grid";
import { Disclaimer, KpiCard, PageHeader, Panel, RiskPill } from "@/components/studio/primitives";
import { useScenario } from "@/components/studio/scenario-context";
import { EPD_NOTICE } from "@/lib/studio/data";
import { riskBand } from "@/lib/studio/engine";
import { formatHei, formatTonnes } from "@/lib/studio/format";
import { pageHead } from "@/lib/studio/head";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  head: () =>
    pageHead(
      "CoolBeam AI — Climate Decision Studio",
      "See heat exposure and structural embodied carbon for nine connected neighbourhoods, then test greening, cool roofs and lower-carbon materials.",
    ),
  component: Index,
});

const STEPS = [
  { n: "01", title: "Select neighbourhood", text: "Pick any of the nine cells on the district grid.", to: "/" },
  { n: "02", title: "Simulate heat interventions", text: "Add tree canopy and cool roofs, and watch the index respond.", to: "/heat" },
  { n: "03", title: "Compare structural materials", text: "Swap concrete and steel specifications at the A1–A3 boundary.", to: "/carbon" },
] as const;

function Index() {
  const { district } = useScenario();
  return (
    <>
      <PageHeader
        step="Your district, at a glance"
        title="A clearer view of urban resilience."
        tagline="One studio for urban heat exposure and structural embodied carbon — explore nine neighbourhoods, test interventions and share the plan."
      />

      <section className="grid gap-8 overflow-hidden rounded-2xl bg-studio-nav p-6 text-studio-nav-foreground sm:p-10 lg:grid-cols-[minmax(0,1fr)_300px] lg:items-center">
        <div>
          <p className="eyebrow text-signal">CoolBeam AI · Climate Decision Studio</p>
          <h2 className="mt-4 max-w-xl text-3xl font-medium leading-[1.12] sm:text-[2.5rem]">
            Small changes. A different urban future.
          </h2>
          <p className="mt-4 max-w-lg text-base leading-relaxed text-studio-nav-muted">
            Trees, cool roofs and smarter material choices add up. Start with heat, then compare carbon.
          </p>
          <Link
            to="/heat"
            className="mt-7 inline-flex h-11 items-center gap-2 rounded-lg bg-signal px-5 text-sm font-semibold text-signal-foreground transition-opacity hover:opacity-90 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-studio-nav-foreground"
          >
            Open Heat Intelligence
            <ArrowRight className="size-4" />
          </Link>
          <p className="eyebrow mt-6 text-[0.625rem] text-studio-nav-muted">Illustrative demo data — unverified</p>
        </div>
        <div className="rounded-xl bg-card p-4 text-foreground">
          <p className="eyebrow mb-3 text-muted-foreground">Live matrix · proposed HEI</p>
          <MiniHeatMatrix />
          <Disclaimer className="mt-3" />
        </div>
      </section>

      <section aria-label="District KPIs" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label="Grid average HEI"
          tag="proposed"
          value={formatHei(district.avgProposedHei)}
          unit="index, 0–100"
          badge={<RiskPill band={riskBand(district.avgProposedHei)} />}
          sub={`Baseline ${formatHei(district.avgBaselineHei)}`}
        />
        <KpiCard
          label="Higher-risk cells"
          tag="proposed"
          value={`${district.higherRiskProposed} / 9`}
          unit="cells at HEI ≥ 65"
          sub={`Baseline ${district.higherRiskBaseline} / 9`}
        />
        <KpiCard
          label="Baseline carbon"
          tag="baseline"
          value={formatTonnes(district.baselineKg)}
          unit="t CO₂e"
          sub="A1–A3 · concrete and steel"
        />
        <KpiCard
          label="Active scenarios"
          tag="neutral"
          tagLabel="Scenario"
          value={`${district.activeScenarios} / 9`}
          unit="cells changed from baseline"
        />
      </section>

      <Panel
        eyebrow="District heat grid"
        title="Nine connected neighbourhoods"
        description="Select a cell to make it the active neighbourhood across the studio."
      >
        <HeatGrid />
      </Panel>

      <div className="grid gap-6 xl:grid-cols-2">
        <Panel eyebrow="Workflow" title="Three steps from question to plan">
          <ol className="space-y-3">
            {STEPS.map((step) => (
              <li key={step.n}>
                <Link
                  to={step.to}
                  className="group grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 rounded-lg border bg-background p-4 transition-colors hover:border-primary/50 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <span className="font-mono text-sm font-semibold text-primary">{step.n}</span>
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold text-foreground">{step.title}</span>
                    <span className="mt-0.5 block text-sm leading-relaxed text-muted-foreground">{step.text}</span>
                  </span>
                  <ArrowRight className="size-4 shrink-0 text-muted-foreground group-hover:text-primary" />
                </Link>
              </li>
            ))}
          </ol>
        </Panel>

        <Panel eyebrow="Methodology & boundaries" title="How the numbers are built" note={EPD_NOTICE}>
          <div className="space-y-4 text-sm leading-relaxed text-muted-foreground">
            <div>
              <p className="font-semibold text-foreground">Heat Exposure Index (HEI)</p>
              <p className="tabular mt-2 overflow-x-auto rounded-lg bg-muted px-3 py-2.5 font-mono text-xs leading-relaxed text-foreground">
                HEI = 0.35 × built-up + 0.30 × impervious + 0.20 × (100 − canopy) + 0.15 × (100 − cool roof)
              </p>
              <p className="mt-2">A dimensionless 0–100 index. Lower is under 35, moderate is 35 to under 65, higher is 65 and above.</p>
            </div>
            <div>
              <p className="font-semibold text-foreground">Embodied carbon boundary</p>
              <p className="mt-1">
                Cradle-to-gate (A1–A3) for structural concrete and steel only. Baseline always uses Standard CEM I and BOF
                steel with baseline quantities.
              </p>
            </div>
          </div>
        </Panel>
      </div>
    </>
  );
}
