import { useState, type FormEvent } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Copy, Download, FileText, Search } from "lucide-react";
import { toast } from "sonner";
import { GuidanceCard } from "@/components/studio/guidance-card";
import { DeltaBadge, PageHeader, Panel, ScenarioTag } from "@/components/studio/primitives";
import { useScenario } from "@/components/studio/scenario-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { answerQuery, QUICK_PROMPTS, type CopilotAnswer } from "@/lib/studio/copilot";
import { formatHei, formatPct, formatTonnes, signed } from "@/lib/studio/format";
import { pageHead } from "@/lib/studio/head";
import { buildExportJson, buildTextReport } from "@/lib/studio/report";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/copilot")({
  head: () =>
    pageHead(
      "Copilot & Synthesis — CoolBeam AI",
      "Ask scenario questions, compare all nine neighbourhoods in one trade-off matrix and export the plan.",
    ),
  component: CopilotPage,
});

function download(filename: string, content: string, type: string) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function CopilotPage() {
  const { state, results } = useScenario();
  const [query, setQuery] = useState("");
  const [answer, setAnswer] = useState<{ question: string; result: CopilotAnswer } | null>(null);

  const ask = (question: string) => {
    const trimmed = question.trim();
    if (!trimmed) return;
    setQuery(trimmed);
    setAnswer({ question: trimmed, result: answerQuery(trimmed, state) });
  };
  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    ask(query);
  };
  const stamp = () => new Date().toISOString();

  const copyReport = async () => {
    try {
      await navigator.clipboard.writeText(buildTextReport(state, stamp()));
      toast.success("Report copied to clipboard");
    } catch {
      toast.error("Copy failed. Use Download text report instead.");
    }
  };

  return (
    <>
      <PageHeader
        step="03 / Synthesise & share"
        title="Copilot & Synthesis"
        tagline="Ask questions about the live scenario, weigh heat against carbon for every neighbourhood and share the result."
      />

      <Panel eyebrow="Deterministic copilot" title="Ask about this scenario" description="Answers are calculated from the live scenario data.">
        <form onSubmit={onSubmit} className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              aria-label="Scenario question"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="e.g. Which cell has the highest heat risk?"
              className="h-11 pl-10"
            />
          </div>
          <Button type="submit" className="h-11 px-6">
            Ask
          </Button>
        </form>
        <div className="mt-3 flex flex-wrap gap-2">
          {QUICK_PROMPTS.map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => ask(prompt)}
              className="cursor-pointer rounded-full border bg-background px-3.5 py-1.5 text-left text-sm text-foreground transition-colors hover:border-primary/50 hover:bg-secondary focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
            >
              {prompt}
            </button>
          ))}
        </div>
        {answer ? (
          <div className="mt-5 rounded-lg border bg-background p-5" aria-live="polite">
            <span className="inline-flex rounded-full border bg-muted px-3 py-1 text-xs font-semibold text-foreground">
              Rule-based answer (not AI-generated)
            </span>
            <p className="mt-3 text-xs text-muted-foreground">“{answer.question}”</p>
            <p className="mt-1 text-base font-semibold text-foreground">{answer.result.title}</p>
            <ul className="tabular mt-2 space-y-1.5 text-sm leading-relaxed text-foreground">
              {answer.result.lines.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </div>
        ) : null}
      </Panel>

      <Panel eyebrow="Trade-off matrix" title="Heat and carbon, all nine neighbourhoods" description="The active neighbourhood is highlighted.">
        <div className="overflow-x-auto">
          <table className="tabular w-full min-w-[46rem] text-sm">
            <thead>
              <tr className="border-b text-left align-bottom">
                <th scope="col" rowSpan={2} className="pb-3 pr-4 text-xs font-semibold text-muted-foreground">Neighbourhood</th>
                <th scope="colgroup" colSpan={3} className="pb-1 pr-4 text-right text-xs font-semibold text-muted-foreground">Heat Exposure Index</th>
                <th scope="colgroup" colSpan={3} className="pb-1 text-right text-xs font-semibold text-muted-foreground">Embodied carbon (t CO₂e)</th>
              </tr>
              <tr className="border-b">
                <th scope="col" className="pb-3 pr-4 text-right"><ScenarioTag kind="baseline" /></th>
                <th scope="col" className="pb-3 pr-4 text-right"><ScenarioTag kind="proposed" /></th>
                <th scope="col" className="pb-3 pr-4 text-right text-xs font-semibold text-muted-foreground">Δ HEI</th>
                <th scope="col" className="pb-3 pr-4 text-right"><ScenarioTag kind="baseline" /></th>
                <th scope="col" className="pb-3 pr-4 text-right"><ScenarioTag kind="proposed" /></th>
                <th scope="col" className="pb-3 text-right text-xs font-semibold text-muted-foreground">Reduction</th>
              </tr>
            </thead>
            <tbody>
              {results.map((r) => {
                const isActive = r.cell.id === state.activeId;
                return (
                  <tr key={r.cell.id} className={cn("border-b last:border-b-0", isActive && "bg-secondary")}>
                    <th scope="row" className={cn("py-3 pl-3 pr-4 text-left font-medium text-foreground", isActive && "border-l-2 border-primary")}>
                      <span className="mr-2 font-mono text-xs font-semibold text-primary">{r.cell.id}</span>
                      {r.cell.name}
                    </th>
                    <td className="py-3 pr-4 text-right font-mono text-muted-foreground">{formatHei(r.heat.baseline)}</td>
                    <td className="py-3 pr-4 text-right font-mono font-semibold text-foreground">{formatHei(r.heat.proposed)}</td>
                    <td className="py-3 pr-4 text-right">
                      <DeltaBadge value={signed(r.heat.delta)} good={r.heat.delta === 0 ? null : r.heat.delta < 0} />
                    </td>
                    <td className="py-3 pr-4 text-right font-mono text-muted-foreground">{formatTonnes(r.carbon.baselineKg)}</td>
                    <td className="py-3 pr-4 text-right font-mono font-semibold text-foreground">{formatTonnes(r.carbon.proposedKg)}</td>
                    <td className="py-3 pr-3 text-right">
                      <DeltaBadge
                        value={`${formatPct(r.carbon.reductionPct)}%`}
                        good={r.carbon.reductionPct === 0 ? null : r.carbon.reductionPct > 0}
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Panel>

      <Panel eyebrow="Export & share" title="Take the plan with you" description="Exports include every neighbourhood, the district summary and all disclaimers.">
        <div className="flex flex-wrap gap-3">
          <Button onClick={() => download("coolbeam-scenario.json", JSON.stringify(buildExportJson(state, stamp()), null, 2), "application/json")}>
            <Download />
            Download JSON
          </Button>
          <Button variant="outline" onClick={() => download("coolbeam-report.txt", buildTextReport(state, stamp()), "text/plain")}>
            <FileText />
            Download text report
          </Button>
          <Button variant="outline" onClick={copyReport}>
            <Copy />
            Copy report
          </Button>
        </div>
      </Panel>

      <GuidanceCard />
    </>
  );
}
