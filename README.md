# CoolBeam AI — Nepal Plan Insight

**A climate decision studio for Nepal's cities: see which neighbourhoods run hottest, test ways to cool them, and compare how much carbon your building materials lock in.**

🌐 **Live app:** https://nepal-plan-insight.lovable.app

> ⚠️ **Please read:** The nine neighbourhoods in the planning studio use **illustrative demo data — unverified**. The numbers are made up to show how the tool works and must not be used for real planning decisions. The **Nepal Live** page is the exception: it shows real-time readings from a public weather service.

---

## Table of contents

1. [What is this project?](#what-is-this-project)
2. [Who is it for?](#who-is-it-for)
3. [Features](#features)
4. [How to use it (a 2-minute tour)](#how-to-use-it-a-2-minute-tour)
5. [How it works](#how-it-works)
6. [The formulas and calculations](#the-formulas-and-calculations)
7. [The demo data](#the-demo-data)
8. [Worked example: Kathmandu](#worked-example-kathmandu)
9. [Nepal Live: real-time data](#nepal-live-real-time-data)
10. [Tech stack](#tech-stack)
11. [Project structure](#project-structure)
12. [Run it on your own computer](#run-it-on-your-own-computer)
13. [Tests](#tests)
14. [Limitations and honesty notes](#limitations-and-honesty-notes)
15. [Credits](#credits)

---

## What is this project?

Cities in Nepal, especially in the Terai plains such as Birgunj and Biratnagar, are getting hotter. Two things make that worse or better:

- **What the ground is covered with.** Concrete and asphalt trap heat, while trees and reflective ("cool") roofs keep things cooler.
- **What buildings are made of.** Making cement and steel releases carbon dioxide before a building is even finished. This is called **embodied carbon**.

CoolBeam AI puts both questions in one place. You pick a neighbourhood, add trees and cool roofs, swap the concrete and steel for lower-carbon versions, and instantly see the *before* and *after*.

The project's goal, in one line: *residents of hot districts should be able to live through heatwaves in cooler, safer neighbourhoods.*

## Who is it for?

- **Students and beginners** who want to understand urban heat and embodied carbon through something interactive
- **Planners, architects and engineers** who want a quick, visual way to compare options (with demo data, as a concept)
- **Anyone curious** about air quality and temperature across Nepal right now

No background knowledge is needed. Every number in the app is explained below.

---

## Features

The app has five pages, shown in the sidebar (or the top menu on mobile).

### 1. Overview
The home page. It gives you the big picture before you start experimenting.
- **Four KPI cards**: grid average HEI, number of higher-risk neighbourhoods, baseline carbon, and number of active scenarios
- **The district heat grid**: nine neighbourhoods as coloured tiles you can click
- **A three-step workflow guide**: select a neighbourhood, simulate heat interventions, compare structural materials
- **A "How the numbers are built" panel** with the main formula and the risk bands

### 2. Heat Intelligence
Where you simulate cooling.
- **District heat map** with colour-coded tiles: green-ish for lower risk, amber for moderate, red-ish for higher
- **Four indicators** for the selected neighbourhood: built-up density, impervious surface, baseline tree canopy, baseline cool roofs
- **Two sliders**: *Tree canopy increase* (up to +50 points) and *Cool-roof increase* (up to +100 points)
- **Baseline vs Proposed** cards showing the Heat Exposure Index (HEI), the change (Δ), and the risk band for each
- **Bar chart** comparing baseline and proposed HEI for all nine neighbourhoods
- **Reset to Baseline** button to undo your changes

### 3. Carbon Optimizer
Where you compare building materials.
- Choose a neighbourhood and a **concrete type** (Standard CEM I, 30% Fly Ash, 50% GGBS Slag) and a **steel type** (Basic Oxygen Furnace, or 70% recycled-scrap Electric Arc Furnace)
- **Four KPI cards**: baseline carbon, proposed carbon, net change, and percentage reduction
- **Charts** comparing baseline vs proposed, plus a breakdown by material (concrete vs steel)
- A clear notice that material swaps need structural verification and verified product declarations (EPDs)

### 4. Copilot & Synthesis
Where you ask questions and share your plan.
- **Scenario Copilot**: type a question such as *"Which cell has the highest heat risk?"* or tap a quick-prompt button. Answers are **rule-based and calculated from your live scenario**. They are *not* AI-generated, and the app says so
- **Trade-off matrix**: one table showing heat *and* carbon for all nine neighbourhoods side by side, with the active one highlighted
- **Export & share**: download a **JSON** file, download a **text report**, or **copy the report** to your clipboard

### 5. Nepal Live
Real-time conditions for **12 places across Nepal** (Kathmandu, Lalitpur, Pokhara, Bharatpur, Biratnagar, Birgunj, Butwal, Nepalgunj, Dharan, Janakpur, Birendranagar, Dhangadhi).
- Current temperature, today's average / high / low
- US Air Quality Index (AQI), PM2.5, PM10, UV index
- Humidity, wind and rainfall
- An air-quality ranking and an average-temperature ranking
- Auto-refresh every 5 minutes, plus a **Refresh now** button

### Features on every page
- **Presets** (top bar): apply a whole-district plan in one click
  - **Baseline**: no changes
  - **Quick Win**: +10 canopy, +20 cool roof, 30% fly-ash concrete
  - **Max Impact**: +30 canopy, +50 cool roof, 50% GGBS concrete, 70% EAF steel
  - The preset label automatically changes to **Custom** if you tweak anything by hand
- **Explain My Plan** button: gives a plain-language summary and exactly three ranked recommendations (issue, action, benefit, trade-off). It tries an **AI-written** version first, and always falls back to a **rule-based** version that works offline. The label always tells you which one you are reading
- **Baseline / Proposed labels** everywhere, so you never confuse "where we are" with "where the plan takes us"

---

## How to use it (a 2-minute tour)

1. Open the **Heat Intelligence** page.
2. Click a tile on the map, for example **B1 · Kathmandu**. It is a red "higher risk" tile.
3. Drag the **Tree canopy increase** slider to +20 and the **Cool-roof increase** slider to +40. Watch the Proposed HEI drop.
4. Go to **Carbon Optimizer**, pick **50% GGBS Slag Blend** for concrete and **70% EAF Recycled Scrap Steel**. Watch the carbon reduction percentage jump.
5. Go to **Copilot & Synthesis**, ask *"How much carbon can GGBS save across the district?"*, then download your report.
6. Press **Explain My Plan** to get a plain-English summary and three recommendations.

---

## How it works

The app is built in three simple layers.

```
┌─────────────────────────────────────────────────────────┐
│  PAGES (what you see)                                   │
│  Overview · Heat · Carbon · Copilot · Nepal Live        │
└───────────────────────────┬─────────────────────────────┘
                            │ reads / updates
┌───────────────────────────▼─────────────────────────────┐
│  SCENARIO STATE (one shared "plan" for the whole app)   │
│  Which cell is selected + the slider/material choices   │
│  for each of the nine cells                             │
└───────────────────────────┬─────────────────────────────┘
                            │ fed into
┌───────────────────────────▼─────────────────────────────┐
│  CALCULATION ENGINES (plain maths, no screen code)      │
│  Heat engine · Carbon engine · District summary         │
└─────────────────────────────────────────────────────────┘
```

**The key idea:** every page, chart, export and answer reads from the *same* scenario and the *same* engines. That is why the number on the Heat page always matches the number in the exported report. There is only one source of truth.

Other design choices worth knowing:

- **Baseline data is never changed.** The nine neighbourhoods' starting values are read-only. Your sliders only create a *proposed* version on top.
- **The engines are pure maths.** They take numbers in and give numbers out, with no buttons or screens involved. That makes them easy to test.
- **Nepal Live is separate.** The real-time readings are shown for reference and **never feed into** the demo calculations.
- **The copilot is not an AI.** It matches keywords in your question and calculates the answer from the live scenario. It will never invent a number.
- **Guardrails on guidance.** The guidance deliberately avoids temperature units and money. The demo model only produces a dimensionless index and carbon figures, so quoting degrees or costs would be making things up. Any AI text containing them is rejected and the rule-based version is shown instead.

---

## The formulas and calculations

All of this lives in `src/lib/studio/`.

### 1. Heat Exposure Index (HEI)

HEI is a score from **0 to 100**. Higher means more exposed to heat. It is *not* a temperature. It is a simple index built from four land-cover percentages.

```
HEI = 0.35 × built-up
    + 0.30 × impervious
    + 0.20 × (100 − canopy)
    + 0.15 × (100 − cool roof)
```

| Input | What it means | Effect on HEI |
|---|---|---|
| **Built-up** | % of the area covered by buildings | More buildings → hotter (weight 0.35, the largest) |
| **Impervious** | % of the ground sealed by concrete or asphalt | More sealed ground → hotter (weight 0.30) |
| **Canopy** | % covered by tree shade | More trees → cooler (weight 0.20) |
| **Cool roof** | % of roofs that reflect sunlight | More reflective roofs → cooler (weight 0.15) |

Notice that canopy and cool roof are subtracted from 100. That flips them around: *less* tree cover means a *bigger* number.

**Rounding:** the result is rounded to one decimal place. The code uses whole-number weights (35, 30, 20, 15) and divides by 10 at the end, so values like 62.25 round exactly.

**A handy rule of thumb that falls out of the formula:**
- Each **+10 points of tree canopy** lowers HEI by **2.0**
- Each **+10 points of cool roofs** lowers HEI by **1.5**

(Built-up and impervious percentages are fixed in this demo, so only canopy and cool roofs can be changed.)

### 2. Risk bands

| HEI | Band |
|---|---|
| Below 35 | 🟢 **Lower risk** |
| 35 to below 65 | 🟡 **Moderate risk** |
| 65 and above | 🔴 **Higher risk** |

### 3. Applying your interventions

When you move a slider, the app adds your increase to the baseline, with safety limits:

```
effective canopy    = baseline canopy    + canopy slider    (slider limited to 0–50)
effective cool roof = baseline cool roof + cool-roof slider (slider limited to 0–100)
```

Both effective values are then capped at **100%**, because you can't cover more than the whole area. Then:

```
Baseline HEI = HEI(original values)
Proposed HEI = HEI(original built-up, original impervious,
                   effective canopy, effective cool roof)
Δ HEI        = Proposed HEI − Baseline HEI     (negative is good)
```

### 4. Embodied carbon (A1–A3)

"A1–A3" is the industry name for the **cradle-to-gate** stage: digging up raw materials, transporting them, and manufacturing the product. It does **not** include construction, use, maintenance or demolition, and only covers **structural concrete and steel**.

The app multiplies each material's quantity by an **emission factor**:

```
Concrete carbon (kg CO₂e) = concrete volume (m³) × concrete factor (kg CO₂e per m³)
Steel carbon    (kg CO₂e) = steel mass (kg)      × steel factor    (kg CO₂e per kg)
Total carbon                = Concrete carbon + Steel carbon
```

**Emission factors used:**

| Material | Option | Factor |
|---|---|---|
| Concrete | Standard CEM I *(the baseline)* | 320 kg CO₂e / m³ |
| Concrete | 30% Fly Ash Blend | 240 kg CO₂e / m³ |
| Concrete | 50% GGBS Slag Blend | 175 kg CO₂e / m³ |
| Steel | Basic Oxygen Furnace, BOF *(the baseline)* | 1.9 kg CO₂e / kg |
| Steel | 70% EAF Recycled Scrap | 1.1 kg CO₂e / kg |

*Plain-English notes:* Fly ash and GGBS (ground granulated blast-furnace slag) are industrial by-products that replace part of the cement, the most carbon-heavy ingredient in concrete. EAF steel melts recycled scrap in an electric furnace instead of making new steel from iron ore.

**Baseline vs proposed:**

```
Baseline carbon = baseline concrete m³ × 320  +  baseline steel kg × 1.9
Proposed carbon = chosen concrete m³ × chosen concrete factor
                + chosen steel kg   × chosen steel factor
Net change      = Proposed − Baseline          (negative is good)
Reduction %     = −(Proposed − Baseline) ÷ Baseline × 100
```

The baseline **always** assumes Standard CEM I concrete and BOF steel. If the baseline is zero, the reduction is shown as 0% (to avoid dividing by zero). Tonnes = kg ÷ 1,000.

### 5. District summary

The Overview KPIs and the "district" lines in reports are built from all nine neighbourhoods:

```
Average baseline HEI = sum of the 9 baseline HEIs ÷ 9      (rounded to 1 decimal)
Average proposed HEI = sum of the 9 proposed HEIs ÷ 9      (rounded to 1 decimal)
Average Δ HEI        = average proposed − average baseline
Higher-risk cells    = number of cells with HEI ≥ 65
District carbon      = sum of the 9 cells' carbon (baseline and proposed)
District reduction % = same reduction formula, on the district totals
Active scenarios     = number of cells changed from baseline
```

### 6. Air Quality Index bands (Nepal Live)

US AQI readings are labelled with the standard US scale:

| AQI | Label |
|---|---|
| 0–50 | Good |
| 51–100 | Moderate |
| 101–150 | Unhealthy for sensitive groups |
| 151–200 | Unhealthy |
| 201–300 | Very unhealthy |
| 301+ | Hazardous |

### 7. Copilot "what-if" answers

When you ask something like *"What is the impact of a 30% cool roof increase?"*, the copilot:
1. Pulls the number out of your question (30). If none is given, it assumes 30 for cool roofs or 20 for canopy
2. Applies that increase to **every cell's baseline** (using the same limits as the sliders)
3. Reports the new district average HEI, the selected cell's change, and how many cells remain in the higher-risk band

Questions about material savings (GGBS, fly ash, EAF) recalculate the district carbon as if *every* cell used that material. Questions about temperature in degrees, cost, price or budget are politely declined, because this studio doesn't model them.

---

## The demo data

Nine fictional "cells" on a 3×3 grid, each named after a real Nepali city. **The percentages and quantities are invented for illustration.**

| Cell | Place | Built-up | Impervious | Canopy | Cool roof | Concrete (m³) | Steel (kg) | Baseline HEI | Band |
|---|---|---|---|---|---|---|---|---|---|
| A1 | Birgunj | 85 | 90 | 5 | 10 | 14,500 | 1,120,000 | 89.2 | 🔴 Higher |
| A2 | Biratnagar | 70 | 80 | 12 | 15 | 9,200 | 740,000 | 78.8 | 🔴 Higher |
| A3 | Nepalgunj | 65 | 75 | 10 | 5 | 8,100 | 610,000 | 77.5 | 🔴 Higher |
| B1 | Kathmandu | 80 | 85 | 15 | 20 | 18,400 | 1,480,000 | 82.5 | 🔴 Higher |
| B2 | Lalitpur | 60 | 65 | 25 | 30 | 7,600 | 590,000 | 66.0 | 🔴 Higher |
| B3 | Bharatpur | 55 | 60 | 30 | 25 | 6,200 | 480,000 | 62.5 | 🟡 Moderate |
| C1 | Butwal | 75 | 78 | 18 | 15 | 12,100 | 980,000 | 78.8 | 🔴 Higher |
| C2 | Pokhara | 45 | 50 | 40 | 35 | 4,800 | 360,000 | 52.5 | 🟡 Moderate |
| C3 | Dharan | 35 | 40 | 55 | 20 | 3,400 | 240,000 | 45.2 | 🟡 Moderate |

At baseline, the district average HEI is **70.3**, with **6 of 9** cells in the higher-risk band.

---

## Worked example: Kathmandu

Let's calculate cell **B1 · Kathmandu** by hand so you can see the formulas in action.

**Starting values:** built-up 80, impervious 85, canopy 15, cool roof 20.

### Heat: baseline

```
HEI = 0.35 × 80  +  0.30 × 85  +  0.20 × (100 − 15)  +  0.15 × (100 − 20)
    = 28.0       +  25.5       +  17.0                +  12.0
    = 82.5   → Higher risk 🔴
```

### Heat: with the "Quick Win" preset (+10 canopy, +20 cool roof)

```
Effective canopy    = 15 + 10 = 25
Effective cool roof = 20 + 20 = 40

HEI = 28.0 + 25.5 + 0.20 × 75 + 0.15 × 60
    = 28.0 + 25.5 + 15.0      + 9.0
    = 77.5   → still Higher risk, Δ = −5.0
```

### Heat: with the "Max Impact" preset (+30 canopy, +50 cool roof)

```
Effective canopy    = 45        Effective cool roof = 70

HEI = 28.0 + 25.5 + 0.20 × 55 + 0.15 × 30
    = 28.0 + 25.5 + 11.0      + 4.5
    = 69.0   → still Higher risk, Δ = −13.5
```

A useful lesson: in a dense, heavily paved area, even the maximum intervention doesn't leave the red band. Built-up and impervious cover (65% of the formula's weight) are doing most of the damage.

### Carbon: baseline

```
Concrete = 18,400 m³ × 320     = 5,888,000 kg
Steel    = 1,480,000 kg × 1.9  = 2,812,000 kg
Total                          = 8,700,000 kg = 8,700 tonnes CO₂e
```

### Carbon: "Max Impact" (50% GGBS + 70% EAF)

```
Concrete = 18,400 × 175        = 3,220,000 kg
Steel    = 1,480,000 × 1.1     = 1,628,000 kg
Total                          = 4,848,000 kg = 4,848 tonnes CO₂e

Reduction = (8,700 − 4,848) ÷ 8,700 × 100 = 44.3 %
```

### Carbon: "Quick Win" (30% fly ash, steel unchanged)

```
Concrete = 18,400 × 240        = 4,416,000 kg
Steel    = 1,480,000 × 1.9     = 2,812,000 kg
Total                          = 7,228,000 kg = 7,228 tonnes CO₂e

Reduction = (8,700 − 7,228) ÷ 8,700 × 100 = 16.9 %
```

---

## Nepal Live: real-time data

The **Nepal Live** page uses **[Open-Meteo](https://open-meteo.com)**, a free public weather and air-quality service that needs no account or API key. The app makes two requests (weather and air quality) covering all 12 places at once, then:

- checks that the response has the expected shape (using a validation library called Zod), so bad data can't crash the page
- fills in anything missing with a dash instead of a wrong number
- refreshes automatically every **5 minutes**, and treats data as fresh for 1 minute
- shows a friendly "Live data is unavailable right now" message if the service can't be reached

Times are shown in **Nepal Standard Time** (Asia/Kathmandu, UTC+05:45).

> Remember: these readings sit *beside* the demo model for context. They are never used in the HEI or carbon calculations.

---

## Tech stack

| Part | Technology | Why it's used |
|---|---|---|
| Framework | **TanStack Start** + **React 19** | Full-stack React with file-based pages |
| Language | **TypeScript** | Catches mistakes before the code runs |
| Build tool | **Vite** | Fast development and builds |
| Styling | **Tailwind CSS 4** + **shadcn/ui** (Radix UI) | Clean, accessible components |
| Charts | **Recharts** | The bar charts |
| Data fetching | **TanStack Query** | Caching and auto-refresh for live data |
| Validation | **Zod** | Checks data from forms, APIs and AI |
| AI guidance | **Lovable AI Gateway** | Optional AI-written "Explain My Plan" |
| Live data | **Open-Meteo API** | Real-time weather and air quality |
| Testing | **Vitest** + Testing Library | Automated checks of the maths and routing |
| Built with | **[Lovable](https://lovable.dev)** | AI-assisted app builder |

---

## Project structure

```
nepal-plan-insight/
├── src/
│   ├── routes/                  ← the five pages (file-based routing)
│   │   ├── index.tsx            Overview
│   │   ├── heat.tsx             Heat Intelligence
│   │   ├── carbon.tsx           Carbon Optimizer
│   │   ├── copilot.tsx          Copilot & Synthesis
│   │   ├── nepal.tsx            Nepal Live
│   │   └── __root.tsx           App shell shared by every page
│   │
│   ├── lib/
│   │   ├── studio/              ← the brain of the app
│   │   │   ├── data.ts            The 9 demo neighbourhoods (read-only)
│   │   │   ├── engine.ts          HEI formula, risk bands, intervention limits
│   │   │   ├── carbon-engine.ts   Emission factors and carbon maths
│   │   │   ├── scenario.ts        Presets, results, district summary
│   │   │   ├── copilot.ts         Rule-based question answering
│   │   │   ├── advice.ts          Guidance schema + guardrails
│   │   │   ├── fallback-advice.ts Offline rule-based recommendations
│   │   │   ├── report.ts          JSON and text report builders
│   │   │   └── format.ts          Number formatting
│   │   ├── nepal-live.ts        Open-Meteo fetching + AQI bands
│   │   ├── advice.server.ts     Server-side AI call
│   │   └── advice.functions.ts  Bridge between browser and server
│   │
│   ├── components/
│   │   ├── studio/              App-specific pieces (heat grid, guidance
│   │   │                        card, sidebar shell, shared scenario state)
│   │   └── ui/                  Reusable buttons, sliders, tables, etc.
│   │
│   └── test/                    Automated tests
│
├── public/                      Favicon and static files
├── package.json                 Dependencies and scripts
└── vite.config.ts               Build configuration
```

**Where to look if you want to change something:**
- Change a **formula or weight** → `src/lib/studio/engine.ts`
- Change an **emission factor** → `src/lib/studio/carbon-engine.ts`
- Change the **demo neighbourhoods** → `src/lib/studio/data.ts`
- Change the **presets** → `src/lib/studio/scenario.ts`
- Add a **city to Nepal Live** → `src/lib/nepal-live.ts`

---

## Run it on your own computer

### What you need first
- **Node.js** (version 18 or newer). Download it from [nodejs.org](https://nodejs.org) or install it with [nvm](https://github.com/nvm-sh/nvm#installing-and-updating)
- **Git** (to download the project)
- A code editor such as [VS Code](https://code.visualstudio.com) (optional but helpful)

### Steps

```bash
# 1. Download the project
git clone https://github.com/YUK0N7/nepal-plan-insight.git

# 2. Go into the project folder
cd nepal-plan-insight

# 3. Install everything the project depends on
npm install

# 4. Start the app
npm run dev
```

Then open the address shown in your terminal (usually `http://localhost:5173`) in your browser.

### Handy commands

| Command | What it does |
|---|---|
| `npm run dev` | Starts the app for development, with live reloading |
| `npm run build` | Creates an optimised production version |
| `npm run preview` | Previews the production build locally |
| `npm run test` | Runs the automated tests once |
| `npm run test:watch` | Re-runs tests whenever you save |
| `npm run lint` | Checks the code for problems |
| `npm run format` | Auto-formats the code |

**Good to know:** the project also includes a `bun.lock` file, so [Bun](https://bun.sh) works too (`bun install`, `bun run dev`).

**Can't see the AI guidance?** The AI-written version of *Explain My Plan* needs Lovable's AI gateway, which is available when the app runs on Lovable. On your own computer it may not be reachable, and the app will automatically show the **rule-based** guidance instead. Everything else works normally.

---

## Tests

The automated tests (`src/test/`) protect the most important promises:

- HEI follows the exact formula (0.35 / 0.30 / 0.20 / 0.15)
- Risk bands switch at exactly 35 and 65
- Interventions are limited to +50 canopy and +100 cool roof, and effective values never exceed 100%
- Baseline carbon uses CEM I and BOF steel with baseline quantities
- Proposed carbon, the change and the reduction percentage are right
- Presets apply correctly, and the label switches to "Custom" after a manual change
- The home page route loads instead of showing "not found"

Run them with `npm run test`.

---

## Limitations and honesty notes

This project is deliberately upfront about what it is and isn't:

- **Demo data.** The nine neighbourhoods' percentages and material quantities are illustrative and unverified. They are not measurements of the real cities.
- **HEI is an index, not a temperature.** A score of 80 does not mean 80 degrees. It's a relative score for comparing options.
- **The model is simple on purpose.** It uses four inputs and fixed weights. Real urban heat also depends on wind, humidity, building height, water bodies, altitude and more.
- **Built-up and impervious cover are fixed.** Only canopy and cool roofs can change in the simulator.
- **Carbon covers A1–A3 only.** It counts concrete and steel production, not construction, operation, maintenance or demolition, and not other materials.
- **Proposed is not achieved.** Material swaps are proposals. They need structural engineering verification and verified Environmental Product Declarations (EPDs) before anyone relies on the savings.
- **No money.** The studio does not estimate costs, budgets or payback.
- **Real-time data is for context.** Nepal Live depends on a third-party service and can be briefly unavailable.

---

## Credits

- Built with **[Lovable](https://lovable.dev)**. Continue developing it in the [Lovable editor](https://lovable.dev/projects/368a8176-f0b6-4bb9-a600-a5b8b4a48317); changes sync to this repository.
- Real-time weather and air quality by **[Open-Meteo](https://open-meteo.com)**.
- UI components from **[shadcn/ui](https://ui.shadcn.com)** and **[Radix UI](https://www.radix-ui.com)**.
- Created by **[@YUK0N7](https://github.com/YUK0N7)**.

---

<p align="center"><em>Made for cooler, safer neighbourhoods in Nepal. 🌳🏔️</em></p>
