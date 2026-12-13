import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Leaf, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { BOUNDARY_TAG, DEMO_DISCLAIMER } from "@/lib/studio/data";
import { formatPct } from "@/lib/studio/format";
import { PRESET_IDS, PRESETS, type PresetId } from "@/lib/studio/scenario";
import { useScenario } from "./scenario-context";

function BrandMark() {
  return (
    <span aria-hidden className="grid size-9 shrink-0 grid-cols-3 gap-0.5 rounded-lg bg-studio-nav-soft p-1.5">
      {[1, 0.55, 0.3, 0.55, 1, 0.55, 0.3, 0.55, 1].map((opacity, i) => (
        <span key={i} className="rounded-[2px] bg-signal" style={{ opacity }} />
      ))}
    </span>
  );
}

function useNavItems() {
  const { district } = useScenario();
  return [
    { to: "/", label: "Overview", badge: "9 cells" },
    { to: "/heat", label: "Heat Intelligence", badge: `${district.higherRiskProposed} higher` },
    { to: "/carbon", label: "Carbon Optimizer", badge: `−${formatPct(Math.max(0, district.reductionPct))}%` },
    { to: "/copilot", label: "Copilot & Synthesis", badge: `${district.activeScenarios}/9` },
    { to: "/nepal", label: "Nepal Live", badge: "Live" },
  ] as const;
}

const navBase =
  "group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-studio-nav-muted transition-colors hover:bg-studio-nav-soft hover:text-studio-nav-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-signal";
const navActive = "bg-studio-nav-soft text-studio-nav-foreground [&_[data-badge]]:bg-signal [&_[data-badge]]:text-signal-foreground";

function Sidebar() {
  const items = useNavItems();
  return (
    <aside className="sticky top-0 hidden h-screen flex-col overflow-y-auto bg-studio-nav px-4 py-6 text-studio-nav-foreground lg:flex">
      <Link to="/" className="flex items-center gap-3 rounded-lg px-2 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-signal">
        <BrandMark />
        <span className="min-w-0">
          <span className="block font-display text-xl font-medium leading-tight">CoolBeam AI</span>
          <span className="eyebrow block text-[0.625rem] text-studio-nav-muted">Climate Decision Studio</span>
        </span>
      </Link>

      <p className="eyebrow mt-10 px-3 text-[0.625rem] text-studio-nav-muted">Workspace</p>
      <nav aria-label="Workspace" className="mt-3 space-y-1">
        {items.map((item, index) => (
          <Link key={item.to} to={item.to} activeOptions={{ exact: true }} className={navBase} activeProps={{ className: navActive }}>
            <span className="font-mono text-[0.6875rem] text-studio-nav-muted">{String(index + 1).padStart(2, "0")}</span>
            <span className="min-w-0 flex-1 truncate">{item.label}</span>
            <span data-badge className="tabular rounded-full bg-studio-nav-soft px-2 py-0.5 text-[0.6875rem] font-semibold group-hover:bg-studio-nav">
              {item.badge}
            </span>
            <ArrowUpRight className="size-3.5 shrink-0 opacity-50 group-hover:opacity-100" />
          </Link>
        ))}
      </nav>

      <div className="mt-auto pt-8">
        <div className="rounded-xl border border-studio-nav-soft bg-studio-nav-soft/60 p-4">
          <Leaf className="size-5 text-signal" />
          <p className="mt-3 font-display text-lg leading-snug">Explore. Compare. Inform.</p>
          <p className="mt-1.5 text-sm leading-relaxed text-studio-nav-muted">
            One connected workspace for urban heat and structural carbon.
          </p>
          <p className="eyebrow mt-3 text-[0.5625rem] text-studio-nav-muted">{DEMO_DISCLAIMER}</p>
        </div>
        <p className="eyebrow mt-5 px-1 text-[0.625rem] text-studio-nav-muted">CoolBeam AI Demo / 01</p>
      </div>
    </aside>
  );
}

function MobileNav() {
  const items = useNavItems();
  return (
    <div className="bg-studio-nav text-studio-nav-foreground lg:hidden">
      <Link to="/" className="flex items-center gap-3 px-4 pt-4">
        <BrandMark />
        <span>
          <span className="block font-display text-lg font-medium leading-tight">CoolBeam AI</span>
          <span className="eyebrow block text-[0.5625rem] text-studio-nav-muted">Climate Decision Studio</span>
        </span>
      </Link>
      <nav aria-label="Workspace" className="flex gap-1 overflow-x-auto px-3 py-3">
        {items.map((item) => (
          <Link
            key={item.to}
            to={item.to}
            activeOptions={{ exact: true }}
            className="shrink-0 rounded-full px-3 py-1.5 text-sm font-medium"
            inactiveProps={{ className: "text-studio-nav-muted" }}
            activeProps={{ className: "bg-signal text-signal-foreground" }}
          >
            {item.label}
          </Link>
        ))}
      </nav>
    </div>
  );
}

function TopBar() {
  const { active, preset, selectPreset, resetAll } = useScenario();
  return (
    <div className="sticky top-0 z-30 border-b bg-background/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-x-4 gap-y-3 px-4 py-3 sm:px-8">
        <nav aria-label="Breadcrumb" className="hidden text-sm text-muted-foreground md:block">
          Urban resilience <span className="mx-1.5 text-border">/</span>
          <span className="font-medium text-foreground">Neighbourhood studio</span>
        </nav>
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2 md:flex-none md:justify-end">
          <span className="inline-flex h-9 min-w-0 items-center gap-2 rounded-full border bg-card px-3.5 text-sm font-medium text-foreground">
            <span aria-hidden className="size-2 shrink-0 rounded-full bg-primary" />
            <span className="truncate">
              <span className="font-mono text-xs">{active.cell.id}</span> · {active.cell.name}
            </span>
          </span>
          <Select value={preset} onValueChange={(value) => value !== "custom" && selectPreset(value as PresetId)}>
            <SelectTrigger aria-label="Scenario preset" className="h-9 w-[150px] bg-card font-medium">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {PRESET_IDS.map((id) => (
                <SelectItem key={id} value={id}>
                  {PRESETS[id].label}
                </SelectItem>
              ))}
              <SelectItem value="custom" disabled>
                Custom
              </SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" onClick={resetAll} className="bg-card">
            <RotateCcw />
            Reset all
          </Button>
        </div>
      </div>
    </div>
  );
}

export function StudioShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-background lg:grid lg:grid-cols-[304px_minmax(0,1fr)]">
      <Sidebar />
      <div className="flex min-h-screen min-w-0 flex-col">
        <MobileNav />
        <TopBar />
        <main className="mx-auto w-full max-w-[1280px] flex-1 space-y-8 px-4 py-8 sm:px-8 sm:py-10">{children}</main>
        <footer className="border-t">
          <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-8">
            <span className="eyebrow rounded-md border bg-card px-2.5 py-1 text-[0.625rem] text-foreground">{BOUNDARY_TAG}</span>
            <p className="eyebrow text-[0.625rem] text-muted-foreground">{DEMO_DISCLAIMER}</p>
          </div>
        </footer>
      </div>
    </div>
  );
}
