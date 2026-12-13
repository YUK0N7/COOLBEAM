import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import type { CellId } from "@/lib/studio/data";
import { CELL_BY_ID } from "@/lib/studio/data";
import {
  allResults,
  applyPreset,
  cellResult,
  detectPreset,
  districtSummary,
  initialState,
  presetScenario,
  PRESETS,
  type CellResult,
  type CellScenario,
  type DistrictSummary,
  type PresetId,
  type ScenarioState,
} from "@/lib/studio/scenario";

interface ScenarioContextValue {
  state: ScenarioState;
  results: CellResult[];
  active: CellResult;
  district: DistrictSummary;
  preset: PresetId | "custom";
  setActive: (id: CellId) => void;
  updateCell: (id: CellId, patch: Partial<CellScenario>) => void;
  resetCell: (id: CellId) => void;
  selectPreset: (id: PresetId) => void;
  resetAll: () => void;
}

const ScenarioContext = createContext<ScenarioContextValue | null>(null);

export function ScenarioProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<ScenarioState>(initialState);

  const setActive = useCallback((id: CellId) => setState((s) => ({ ...s, activeId: id })), []);
  const updateCell = useCallback(
    (id: CellId, patch: Partial<CellScenario>) =>
      setState((s) => ({ ...s, scenarios: { ...s.scenarios, [id]: { ...s.scenarios[id], ...patch } } })),
    [],
  );
  const resetCell = useCallback(
    (id: CellId) =>
      setState((s) => ({
        ...s,
        scenarios: { ...s.scenarios, [id]: presetScenario(CELL_BY_ID[id], PRESETS.baseline) },
      })),
    [],
  );
  const selectPreset = useCallback(
    (id: PresetId) => setState((s) => ({ ...s, scenarios: applyPreset(id) })),
    [],
  );
  const resetAll = useCallback(() => selectPreset("baseline"), [selectPreset]);

  const value = useMemo<ScenarioContextValue>(() => {
    const results = allResults(state.scenarios);
    return {
      state,
      results,
      active: cellResult(state.activeId, state.scenarios),
      district: districtSummary(results),
      preset: detectPreset(state.scenarios),
      setActive,
      updateCell,
      resetCell,
      selectPreset,
      resetAll,
    };
  }, [state, setActive, updateCell, resetCell, selectPreset, resetAll]);

  return <ScenarioContext.Provider value={value}>{children}</ScenarioContext.Provider>;
}

export function useScenario() {
  const ctx = useContext(ScenarioContext);
  if (!ctx) throw new Error("useScenario must be used inside ScenarioProvider");
  return ctx;
}
