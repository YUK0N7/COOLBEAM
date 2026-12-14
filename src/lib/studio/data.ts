// Immutable baseline dataset for the 3×3 district grid. Never mutate.
export const CELL_IDS = ["A1", "A2", "A3", "B1", "B2", "B3", "C1", "C2", "C3"] as const;
export type CellId = (typeof CELL_IDS)[number];

export interface Cell {
  readonly id: CellId;
  readonly name: string;
  readonly builtUp: number;
  readonly impervious: number;
  readonly canopy: number;
  readonly coolRoof: number;
  readonly concreteM3: number;
  readonly steelKg: number;
}

export const CELL_BY_ID: Readonly<Record<CellId, Cell>> = {
  A1: { id: "A1", name: "Birgunj", builtUp: 85, impervious: 90, canopy: 5, coolRoof: 10, concreteM3: 14500, steelKg: 1120000 },
  A2: { id: "A2", name: "Biratnagar", builtUp: 70, impervious: 80, canopy: 12, coolRoof: 15, concreteM3: 9200, steelKg: 740000 },
  A3: { id: "A3", name: "Nepalgunj", builtUp: 65, impervious: 75, canopy: 10, coolRoof: 5, concreteM3: 8100, steelKg: 610000 },
  B1: { id: "B1", name: "Kathmandu", builtUp: 80, impervious: 85, canopy: 15, coolRoof: 20, concreteM3: 18400, steelKg: 1480000 },
  B2: { id: "B2", name: "Lalitpur", builtUp: 60, impervious: 65, canopy: 25, coolRoof: 30, concreteM3: 7600, steelKg: 590000 },
  B3: { id: "B3", name: "Bharatpur", builtUp: 55, impervious: 60, canopy: 30, coolRoof: 25, concreteM3: 6200, steelKg: 480000 },
  C1: { id: "C1", name: "Butwal", builtUp: 75, impervious: 78, canopy: 18, coolRoof: 15, concreteM3: 12100, steelKg: 980000 },
  C2: { id: "C2", name: "Pokhara", builtUp: 45, impervious: 50, canopy: 40, coolRoof: 35, concreteM3: 4800, steelKg: 360000 },
  C3: { id: "C3", name: "Dharan", builtUp: 35, impervious: 40, canopy: 55, coolRoof: 20, concreteM3: 3400, steelKg: 240000 },
};

export const CELLS: readonly Cell[] = CELL_IDS.map((id) => CELL_BY_ID[id]);

export const DEMO_DISCLAIMER = "Illustrative demo data — unverified";
export const EPD_NOTICE =
  "Material substitutions require structural verification and verified EPDs. Proposed changes are not achieved reductions.";
export const BOUNDARY_TAG = "A1–A3 · DEMO STUDIO";
