import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Loader2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getClimateAdvice } from "@/lib/advice.functions";
import { buildAdviceContext, type Advice, type AdviceContext, type AdviceSource } from "@/lib/studio/advice";
import { DEMO_DISCLAIMER, EPD_NOTICE } from "@/lib/studio/data";
import { fallbackAdvice } from "@/lib/studio/fallback-advice";
import { cn } from "@/lib/utils";
import { Panel } from "./primitives";
import { useScenario } from "./scenario-context";

interface View {
  advice: Advice;
  source: AdviceSource;
  cellLabel: string;
}

export function GuidanceCard() {
  const { state, active } = useScenario();
  const [view, setView] = useState<View | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const requestAdvice = useServerFn(getClimateAdvice);
  const cellLabel = `${active.cell.id} · ${active.cell.name}`;

  const mutation = useMutation({
    mutationFn: (context: AdviceContext) => requestAdvice({ data: context }),
    onSuccess: (response, context) => {
      if (response.ok) {
        setView({ advice: response.advice, source: "ai", cellLabel: `${context.cell.id} · ${context.cell.name}` });
        setNote(null);
      } else {
        setNote("AI guidance is unavailable right now, so this is the rule-based version.");
      }
    },
    onError: () => setNote("AI guidance is unavailable right now, so this is the rule-based version."),
  });

  const explain = () => {
    // Rule-based guidance appears instantly; the AI version replaces it when it arrives.
    setView({ advice: fallbackAdvice(state), source: "rule", cellLabel });
    if (typeof navigator !== "undefined" && !navigator.onLine) {
      setNote("You are offline, so this is the rule-based version.");
      return;
    }
    setNote("Preparing the AI version. Rule-based guidance is shown meanwhile.");
    mutation.mutate(buildAdviceContext(state));
  };

  return (
    <Panel
      eyebrow="Resilience guidance"
      title="Explain My Plan"
      description={`Three prioritised recommendations for ${cellLabel}, based on the current scenario.`}
      note={EPD_NOTICE}
      action={
        <Button size="lg" onClick={explain} disabled={mutation.isPending} className="h-11 px-6 text-sm font-semibold shadow-panel">
          {mutation.isPending ? <Loader2 className="animate-spin" /> : <Sparkles />}
          {mutation.isPending ? "Explaining…" : "Explain My Plan"}
        </Button>
      }
    >
      {view ? (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <span
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold",
                view.source === "ai"
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-muted text-foreground",
              )}
            >
              {view.source === "ai" ? "AI-Generated Guidance" : "Rule-Based Guidance (not AI-generated)"}
            </span>
            <span className="font-mono text-xs text-muted-foreground">{view.cellLabel}</span>
          </div>
          {note ? (
            <p role="status" className="text-sm text-muted-foreground">
              {note}
            </p>
          ) : null}
          <p className="text-base leading-relaxed text-foreground">{view.advice.summary}</p>
          <ol className="grid gap-4 xl:grid-cols-3">
            {view.advice.recommendations.map((rec) => (
              <li key={rec.priority} className="flex flex-col rounded-lg border bg-background p-4">
                <span className="eyebrow text-primary">Priority {rec.priority}</span>
                <dl className="mt-3 space-y-3 text-sm leading-relaxed">
                  {(
                    [
                      ["Issue", rec.issue],
                      ["Action", rec.action],
                      ["Expected benefit", rec.benefit],
                      ["Trade-off", rec.tradeoff],
                    ] as const
                  ).map(([term, text]) => (
                    <div key={term}>
                      <dt className="text-xs font-semibold text-muted-foreground">{term}</dt>
                      <dd className="mt-0.5 text-foreground">{text}</dd>
                    </div>
                  ))}
                </dl>
                <p className="eyebrow mt-auto pt-4 text-[0.625rem] text-muted-foreground">{DEMO_DISCLAIMER}</p>
              </li>
            ))}
          </ol>
          <p className="rounded-lg bg-muted px-4 py-3 text-sm leading-relaxed text-muted-foreground">
            <span className="font-semibold text-foreground">Data limitations. </span>
            {view.advice.limitations}
          </p>
        </div>
      ) : (
        <div className="rounded-lg border border-dashed bg-background px-5 py-8 text-center">
          <p className="text-sm font-medium text-foreground">No guidance yet</p>
          <p className="mx-auto mt-1 max-w-md text-sm leading-relaxed text-muted-foreground">
            Press Explain My Plan for a plain-language summary and three recommendations. It works offline with rule-based
            guidance too.
          </p>
        </div>
      )}
    </Panel>
  );
}
