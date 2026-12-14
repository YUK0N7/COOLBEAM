import { useQuery } from "@tanstack/react-query";
import { cn } from "@/lib/utils";
import { nepalLiveQuery } from "@/lib/nepal-live";
import { RISK_LABEL, type RiskBand } from "@/lib/studio/engine";
import { formatHei } from "@/lib/studio/format";
import { Pill } from "./primitives";
import { useScenario } from "./scenario-context";

const TILE: Record<RiskBand, string> = {
  lower: "bg-risk-low-soft border-risk-low/20",
  moderate: "bg-risk-mid-soft border-risk-mid/25",
  higher: "bg-risk-high-soft border-risk-high/25",
};
const SHORT: Record<RiskBand, string> = { lower: "Lower", moderate: "Moderate", higher: "Higher" };
const DOT: Record<RiskBand, string> = { lower: "bg-risk-low", moderate: "bg-risk-mid", higher: "bg-risk-high" };

export function HeatLegend() {
  const items: [RiskBand, string][] = [
    ["lower", "Lower (<35)"],
    ["moderate", "Moderate (35–<65)"],
    ["higher", "Higher (≥65)"],
  ];
  return (
    <ul className="flex flex-wrap gap-x-5 gap-y-2 text-xs font-medium text-muted-foreground">
      {items.map(([band, label]) => (
        <li key={band} className="flex items-center gap-2">
          <span aria-hidden className={cn("size-2.5 rounded-sm", DOT[band])} />
          {label}
        </li>
      ))}
    </ul>
  );
}

export function HeatGrid() {
  const { results, state, setActive } = useScenario();
  // Reference only: live readings are shown beside the demo model and never feed its calculations.
  const { data: live } = useQuery(nepalLiveQuery);
  const liveByName = new Map((live?.places ?? []).map((place) => [place.name, place]));
  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <p className="eyebrow text-muted-foreground">Proposed HEI by neighbourhood</p>
        <HeatLegend />
      </div>
      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        {results.map((r) => {
          const selected = r.cell.id === state.activeId;
          const reading = liveByName.get(r.cell.name);
          const liveText = reading
            ? [reading.temp === null ? null : `${reading.temp.toFixed(1)} °C`, reading.aqi === null ? null : `AQI ${reading.aqi.toFixed(0)}`]
                .filter((part) => part !== null)
                .join(" · ")
            : "";
          return (
            <button
              key={r.cell.id}
              type="button"
              aria-pressed={selected}
              aria-label={`${r.cell.id} ${r.cell.name}, proposed HEI ${formatHei(r.heat.proposed)}, ${RISK_LABEL[r.heat.proposedBand]}${liveText ? `, live now ${liveText}` : ""}`}
              onClick={() => setActive(r.cell.id)}
              className={cn(
                "flex min-h-32 min-w-0 cursor-pointer flex-col rounded-lg border p-3 text-left transition-shadow focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring sm:p-4",
                TILE[r.heat.proposedBand],
                selected ? "ring-2 ring-primary ring-offset-2 ring-offset-card" : "hover:shadow-panel",
              )}
            >
              <span className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-semibold text-foreground">{r.cell.id}</span>
                {selected ? <span className="eyebrow text-[0.5625rem] text-primary">Active</span> : null}
              </span>
              <span className="mt-1 line-clamp-2 text-xs leading-snug text-muted-foreground sm:text-sm">{r.cell.name}</span>
              <span className="tabular mt-auto pt-3 font-display text-2xl font-medium leading-none text-foreground sm:text-3xl">
                {formatHei(r.heat.proposed)}
              </span>
              <Pill band={r.heat.proposedBand} className="mt-2 hidden self-start sm:inline-flex">
                {SHORT[r.heat.proposedBand]}
              </Pill>
              {liveText ? (
                <span className="tabular mt-2 flex items-center gap-1.5 border-t border-foreground/10 pt-2 text-[0.6875rem] font-medium leading-tight text-muted-foreground">
                  <span aria-hidden className="size-1.5 shrink-0 rounded-full bg-risk-low" />
                  <span className="min-w-0">Live {liveText}</span>
                </span>
              ) : null}
            </button>
          );
        })}
      </div>
      {live?.ok ? (
        <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
          Live temperature and US AQI are Open-Meteo estimates for each place, shown for reference only. They are not used in the Heat
          Exposure Index.
        </p>
      ) : null}
    </div>
  );
}

export function MiniHeatMatrix() {
  const { results } = useScenario();
  return (
    <div className="grid grid-cols-3 gap-1.5" aria-label="Live 3 by 3 heat matrix, proposed HEI">
      {results.map((r) => (
        <div key={r.cell.id} className={cn("rounded-md border px-2.5 py-2", TILE[r.heat.proposedBand])}>
          <p className="font-mono text-[0.625rem] font-semibold text-muted-foreground">{r.cell.id}</p>
          <p className="tabular font-display text-lg font-medium leading-tight text-foreground">{formatHei(r.heat.proposed)}</p>
        </div>
      ))}
    </div>
  );
}
