<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules

- Calculations live in pure, UI-free modules under `src/lib/studio/` (`engine.ts`, `carbon-engine.ts`, `scenario.ts`); components and exports only call them. Why: one source of truth for every page, preset and export.
- Scenario state is held by `ScenarioProvider` in `__root.tsx`; pages read it with `useScenario()`. Why: edits must persist across navigation.
- Shared visuals (Panel, KpiCard, ScenarioTag, Pill, Disclaimer) come from `src/components/studio/primitives.tsx`; `Panel` and `KpiCard` render the demo disclaimer themselves. Why: card consistency and the mandatory disclaimer.
- AI guidance runs only in `src/lib/advice.server.ts` via `@lovable.dev/ai-gateway` streaming with no timeout; the client shows rule-based guidance first and swaps in the AI result. Why: gateway calls must run to completion and guidance must work offline.
- Live Nepal data (`src/lib/nepal-live.ts`, Open-Meteo, no key) stays separate from the demo district model and never feeds its calculations.
