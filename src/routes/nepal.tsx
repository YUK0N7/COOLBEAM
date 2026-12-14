import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link, useRouter, type ErrorComponentProps } from "@tanstack/react-router";
import { RefreshCw } from "lucide-react";
import { PageHeader, Pill } from "@/components/studio/primitives";
import { Button } from "@/components/ui/button";
import { pageHead } from "@/lib/studio/head";
import { aqiBand, nepalLiveQuery, type PlaceReading } from "@/lib/nepal-live";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/nepal")({
  head: () =>
    pageHead(
      "Nepal Live — CoolBeam AI",
      "Live temperature, today's average, air quality, UV index, humidity and wind for Kathmandu, Pokhara and other places in Nepal.",
    ),
  loader: ({ context }) => context.queryClient.ensureQueryData(nepalLiveQuery),
  component: NepalPage,
  errorComponent: NepalError,
  notFoundComponent: () => (
    <p className="text-sm text-muted-foreground">
      This page was not found. <Link to="/" className="font-medium text-primary underline">Back to overview</Link>
    </p>
  ),
});

function NepalError({ reset }: ErrorComponentProps) {
  const router = useRouter();
  return (
    <div className="rounded-xl border bg-card p-8 text-center">
      <p className="font-semibold text-foreground">Live data could not be loaded</p>
      <Button
        className="mt-4"
        onClick={() => {
          void router.invalidate();
          reset();
        }}
      >
        Try again
      </Button>
    </div>
  );
}

const show = (value: number | null, digits = 0) => (value === null ? "—" : value.toFixed(digits));
const BAR = { lower: "bg-risk-low", moderate: "bg-risk-mid", higher: "bg-risk-high" } as const;

function LiveNote({ className }: { className?: string }) {
  return (
    <p className={cn("eyebrow flex items-center gap-1.5 text-[0.625rem] text-muted-foreground", className)}>
      <span aria-hidden className="size-1.5 shrink-0 rounded-full bg-risk-low" />
      Live modelled data · Open-Meteo · not station readings
    </p>
  );
}

function PlaceCard({ place }: { place: PlaceReading }) {
  const band = place.aqi === null ? null : aqiBand(place.aqi);
  const stats = [
    ["Avg today", show(place.tempAvg, 1), "°C"],
    ["High", show(place.tempMax, 1), "°C"],
    ["Low", show(place.tempMin, 1), "°C"],
    ["PM2.5", show(place.pm25, 1), "µg/m³"],
    ["PM10", show(place.pm10, 1), "µg/m³"],
    ["UV index", show(place.uv, 1), ""],
    ["Humidity", show(place.humidity), "%"],
    ["Wind", show(place.wind, 1), "km/h"],
    ["Rain", show(place.rain, 1), "mm"],
  ] as const;
  return (
    <article className="flex min-w-0 flex-col rounded-xl border bg-card p-5 shadow-panel">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="truncate text-base font-semibold text-foreground">{place.name}</h3>
          <p className="text-xs text-muted-foreground">{place.region} Province</p>
        </div>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <div className="min-w-0">
          <p className="eyebrow text-[0.625rem] text-muted-foreground">Temperature now</p>
          <p className="tabular mt-1.5 font-display text-[2.25rem] font-medium leading-none text-foreground">
            {show(place.temp, 1)}
            <span className="ml-1 font-sans text-sm font-normal text-muted-foreground">°C</span>
          </p>
        </div>
        <div className="min-w-0 border-l pl-3">
          <p className="eyebrow text-[0.625rem] text-muted-foreground">US AQI</p>
          <p className="tabular mt-1.5 font-display text-[2.25rem] font-medium leading-none text-foreground">{show(place.aqi)}</p>
        </div>
      </div>
      <div className="mt-3 min-h-6">{band ? <Pill band={band.band}>{band.label}</Pill> : null}</div>
      <dl className="mt-4 grid grid-cols-3 gap-x-3 gap-y-3 border-t pt-4">
        {stats.map(([label, value, unit]) => (
          <div key={label} className="min-w-0">
            <dt className="text-xs text-muted-foreground">{label}</dt>
            <dd className="tabular mt-0.5 text-sm font-semibold text-foreground">
              {value} <span className="text-xs font-normal text-muted-foreground">{unit}</span>
            </dd>
          </div>
        ))}
      </dl>
      <LiveNote className="mt-4 border-t pt-3" />
    </article>
  );
}

function NepalPage() {
  const { data, refetch, isFetching, dataUpdatedAt } = useSuspenseQuery(nepalLiveQuery);
  const observed = data.places.find((p) => p.observedAt)?.observedAt?.replace("T", " ") ?? null;
  const scale = Math.max(200, ...data.places.map((p) => p.aqi ?? 0));
  const tempScale = Math.max(30, ...data.places.map((p) => p.tempAvg ?? 0));
  const byTemp = [...data.places].sort((a, b) => (b.tempAvg ?? -99) - (a.tempAvg ?? -99));
  const ranked = [...data.places].sort((a, b) => (b.aqi ?? -1) - (a.aqi ?? -1));

  return (
    <>
      <PageHeader
        step="Live context / Nepal"
        title="Nepal Live"
        tagline="Current temperature, today's average, air quality, UV, humidity and wind for twelve places across Nepal. This page is real-time and separate from the demo district."
      />

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-card px-5 py-3.5 shadow-panel">
        <div className="min-w-0">
          <p className="text-sm font-medium text-foreground">
            {data.ok ? (observed ? `Latest reading: ${observed} Nepal time` : "Latest reading loaded") : "Live data is unavailable right now"}
          </p>
          <p className="text-xs text-muted-foreground">Refreshes every 5 minutes while this page is open.</p>
        </div>
        <Button variant="outline" onClick={() => void refetch()} disabled={isFetching} data-updated={dataUpdatedAt}>
          <RefreshCw className={cn(isFetching && "animate-spin")} />
          {isFetching ? "Refreshing…" : "Refresh now"}
        </Button>
      </div>

      {data.ok ? (
        <>
          <section className="rounded-xl border bg-card shadow-panel">
            <div className="border-b px-5 py-4 sm:px-6">
              <p className="eyebrow mb-1 text-muted-foreground">Air quality ranking</p>
              <h3 className="text-base font-semibold text-foreground">US AQI by place, highest first</h3>
            </div>
            <div className="space-y-3 px-5 py-5 sm:px-6">
              {ranked.map((place) => {
                const band = place.aqi === null ? null : aqiBand(place.aqi);
                return (
                  <div key={place.name} className="grid grid-cols-[7.5rem_minmax(0,1fr)_2.5rem] items-center gap-3">
                    <span className="truncate text-sm font-medium text-foreground">{place.name}</span>
                    <div className="h-5 rounded-sm bg-muted">
                      <div
                        className={cn("h-full rounded-sm", band ? BAR[band.band] : "bg-muted")}
                        style={{ width: `${((place.aqi ?? 0) / scale) * 100}%` }}
                      />
                    </div>
                    <span className="tabular text-right font-mono text-sm font-semibold text-foreground">{show(place.aqi)}</span>
                  </div>
                );
              })}
              <p className="pt-1 text-xs text-muted-foreground">
                0–50 good · 51–100 moderate · above 100 unhealthy. Scale runs 0–{scale}.
              </p>
            </div>
            <div className="border-t bg-muted/40 px-5 py-2.5 sm:px-6">
              <LiveNote />
            </div>
          </section>

          <section className="rounded-xl border bg-card shadow-panel">
            <div className="border-b px-5 py-4 sm:px-6">
              <p className="eyebrow mb-1 text-muted-foreground">Average temperature</p>
              <h3 className="text-base font-semibold text-foreground">Today's average by place, warmest first</h3>
            </div>
            <div className="space-y-3 px-5 py-5 sm:px-6">
              {byTemp.map((place) => (
                <div key={place.name} className="grid grid-cols-[7.5rem_minmax(0,1fr)_4rem] items-center gap-3">
                  <span className="truncate text-sm font-medium text-foreground">{place.name}</span>
                  <div className="h-5 rounded-sm bg-muted">
                    <div
                      className="h-full rounded-sm bg-primary"
                      style={{ width: `${Math.min(100, Math.max(0, ((place.tempAvg ?? 0) / tempScale) * 100))}%` }}
                    />
                  </div>
                  <span className="tabular text-right font-mono text-sm font-semibold text-foreground">
                    {show(place.tempAvg, 1)} °C
                  </span>
                </div>
              ))}
              <p className="pt-1 text-xs text-muted-foreground">
                Average air temperature for today, in °C. Scale runs 0–{tempScale.toFixed(0)} °C.
              </p>
            </div>
            <div className="border-t bg-muted/40 px-5 py-2.5 sm:px-6">
              <LiveNote />
            </div>
          </section>

          <section aria-label="Places" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {data.places.map((place) => (
              <PlaceCard key={place.name} place={place} />
            ))}
          </section>
        </>
      ) : (
        <div className="rounded-xl border border-dashed bg-card p-10 text-center">
          <p className="font-semibold text-foreground">We could not reach the live data source</p>
          <p className="mt-1 text-sm text-muted-foreground">Check your connection and press Refresh now.</p>
        </div>
      )}
    </>
  );
}
