import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { DEMO_DISCLAIMER } from "@/lib/studio/data";
import { RISK_LABEL, type RiskBand } from "@/lib/studio/engine";

export function Disclaimer({ className }: { className?: string }) {
  return (
    <p className={cn("eyebrow flex items-center gap-1.5 text-[0.625rem] text-muted-foreground", className)}>
      <span aria-hidden className="size-1.5 shrink-0 rounded-full bg-risk-mid" />
      {DEMO_DISCLAIMER}
    </p>
  );
}

const BAND_CLASS: Record<RiskBand, string> = {
  lower: "bg-risk-low-soft text-risk-low border-risk-low/25",
  moderate: "bg-risk-mid-soft text-risk-mid border-risk-mid/25",
  higher: "bg-risk-high-soft text-risk-high border-risk-high/25",
};

export function Pill({ band, children, className }: { band: RiskBand; children: ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-semibold",
        BAND_CLASS[band],
        className,
      )}
    >
      <span aria-hidden className="size-1.5 rounded-full bg-current" />
      {children}
    </span>
  );
}

export const RiskPill = ({ band, className }: { band: RiskBand; className?: string }) => (
  <Pill band={band} {...(className ? { className } : {})}>
    {RISK_LABEL[band]}
  </Pill>
);

export type TagKind = "baseline" | "proposed" | "neutral";

export function ScenarioTag({ kind, label, className }: { kind: TagKind; label?: string; className?: string }) {
  return (
    <span
      className={cn(
        "eyebrow inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[0.625rem] font-medium",
        kind === "proposed"
          ? "border-primary bg-primary text-primary-foreground"
          : kind === "baseline"
            ? "border-border bg-muted text-muted-foreground"
            : "border-border bg-card text-muted-foreground",
        className,
      )}
    >
      {label ?? (kind === "baseline" ? "Baseline" : kind === "proposed" ? "Proposed" : "Scenario")}
    </span>
  );
}

export function DeltaBadge({ value, good, className }: { value: string; good: boolean | null; className?: string }) {
  return (
    <span
      className={cn(
        "tabular inline-flex items-center whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-semibold",
        good === null
          ? "border-border bg-muted text-muted-foreground"
          : good
            ? BAND_CLASS.lower
            : BAND_CLASS.higher,
        className,
      )}
    >
      {value}
    </span>
  );
}

export function PageHeader({ step, title, tagline }: { step: string; title: string; tagline: string }) {
  return (
    <header className="max-w-3xl">
      <p className="eyebrow text-primary">{step}</p>
      <h1 className="mt-3 text-4xl font-medium leading-[1.1] text-foreground sm:text-[2.75rem]">{title}</h1>
      <p className="mt-3 text-base leading-relaxed text-muted-foreground">{tagline}</p>
    </header>
  );
}

export function Panel({
  eyebrow,
  title,
  description,
  action,
  children,
  className,
  note,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  note?: ReactNode;
}) {
  return (
    <section className={cn("flex min-w-0 flex-col rounded-xl border bg-card shadow-panel", className)}>
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-3 border-b px-5 py-4 sm:px-6">
        <div className="min-w-0">
          {eyebrow ? <p className="eyebrow mb-1 text-muted-foreground">{eyebrow}</p> : null}
          <h3 className="text-base font-semibold leading-snug text-foreground">{title}</h3>
          {description ? <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{description}</p> : null}
        </div>
        {action ? <div className="shrink-0">{action}</div> : null}
      </div>
      <div className="flex-1 px-5 py-5 sm:px-6">{children}</div>
      <div className="space-y-1.5 border-t bg-muted/40 px-5 py-2.5 sm:px-6">
        {note ? <p className="text-xs leading-relaxed text-muted-foreground">{note}</p> : null}
        <Disclaimer />
      </div>
    </section>
  );
}

export function KpiCard({
  label,
  value,
  unit,
  sub,
  tag,
  tagLabel,
  badge,
}: {
  label: string;
  value: string;
  unit: string;
  sub?: string;
  tag: TagKind;
  tagLabel?: string;
  badge?: ReactNode;
}) {
  return (
    <div className="flex h-full min-w-0 flex-col rounded-xl border bg-card p-5 shadow-panel">
      <ScenarioTag kind={tag} {...(tagLabel ? { label: tagLabel } : {})} className="self-start" />
      <p className="mt-3 text-sm font-semibold leading-snug text-foreground">{label}</p>
      <p className="tabular mt-3 font-display text-[2.125rem] font-medium leading-none text-foreground">{value}</p>
      <p className="mt-1.5 text-sm font-medium text-muted-foreground">{unit}</p>
      <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1.5">
        {badge}
        {sub ? <p className="tabular text-sm leading-snug text-muted-foreground">{sub}</p> : null}
      </div>
      <Disclaimer className="mt-auto items-start pt-4 [&>span]:mt-1" />
    </div>
  );
}
