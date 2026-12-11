# Banker's Algorithm — Interactive Resource Allocation & Deadlock Avoidance Simulator

An interactive, browser-native computer science laboratory and educational platform demonstrating how operating systems allocate resources safely and avoid deadlocks using **Edsger Dijkstra's Banker's Algorithm**.

---

## Project Description

Textbook tables rarely explain *why* an operating system skips a process during a safety check, how the `Work` vector grows as processes simulate releasing their allocations, or why a resource request within `Need` and `Available` can still push the system into an unsafe state.

This simulator lets students construct custom process and resource matrices, validate constraints in real time, step forward and backward through immutable algorithm snapshots, inspect dynamic step-by-step explanations, test resource requests with automatic rollback, and practice with a 22-question exam preparation quiz.

---

## Key Features

- **Custom Simulation Configurator**:
  - Supports **1–20 processes** and **1–10 resource types** with custom process and resource names.
  - Safe matrix resizing with confirmation before discarding non-zero entries.
  - Two resource input modes: **Enter Available** directly (with implied Total shown) or **Enter Total Resources** (`Available = Total - Total Allocated`).
  - Live read-only **Need Matrix** (`Need = Max - Allocation`) with strict real-time validation.
- **Interactive Safety Algorithm Simulator**:
  - **Manual Step-by-Step Mode** (`Start`, `Next Step`, `Previous Step` with exact state restoration, `Restart`, `Exit`) plus interactive selection of any currently eligible process.
  - **Automatic Mode** (`Run Automatically`, `Pause`, `Resume`, `Restart`) with playback speeds (`0.5x`, `1x`, `1.5x`, `2x`).
  - **Dynamic Explanation Engine**: Generates beginner-friendly explanations from real calculations, showing exact `Need <= Work` element-wise comparisons and simulated resource releases.
  - **Visual Resource Pools & Process Cards**: Animated process status cards, resource unit blocks, clickable execution timeline, Recharts analytics, and safe sequence visualization.
- **Resource Request Simulator**:
  - Evaluates Condition 1 (`Request <= Need`), Condition 2 (`Request <= Available`), Condition 3 (Temporary Allocation), and Condition 4 (Safety Algorithm).
  - Visualizes **Before Request vs After Request** diffs and guarantees clean rollback when requests are invalid, waiting, or produce an unsafe state.
- **Optional Preset Examples**:
  - Classic Safe State (`P1 → P3 → P4 → P0 → P2`), Unsafe State, Resource Request Granted (`P1: [1, 0, 2]`), and Resource Request Delayed (`P0: [0, 0, 2]`).
- **Practice & Quiz Module**:
  - 22 mathematically verified questions across 8 categories, 4 question formats, and 3 difficulty levels with immediate feedback and "Retry Incorrect" support.
- **LocalStorage Persistence & Theme Support**:
  - Saves custom configurations, simulation history, and Dark/Light theme preference locally in the browser.

---

## Technology Stack

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS
- **Routing**: React Router
- **Animations & Icons**: Framer Motion, Lucide React
- **Data Visualization**: Recharts
- **Testing**: Vitest, React Testing Library, jsdom
- **Persistence**: Browser `LocalStorage` (no backend or external APIs required)

---

## Installation & Running Locally

### Prerequisites
- Node.js 18+ and npm

### Steps

```bash
# 1. Navigate into the project directory
cd Bankers_algorithm

# 2. Install dependencies
npm install

# 3. Start the development server
npm run dev
```

Open the local URL printed by Vite (typically `http://localhost:5173`) in your browser.

### Build for Production

```bash
npm run build
npm run preview
```

---

## Project Folder Structure

```text
Bankers_algorithm/
├── index.html
├── package.json
├── tailwind.config.js
├── tsconfig.json
├── vite.config.ts
└── src/
    ├── algorithms/
    │   ├── __tests__/
    │   │   ├── bankerSafety.test.ts
    │   │   ├── matrixValidation.test.ts
    │   │   └── resourceRequest.test.ts
    │   ├── bankerSafety.ts        # Safety Algorithm, element-wise checks, explanations
    │   ├── matrixValidation.ts    # Need calculation, dimension resizing, validation
    │   ├── resourceRequest.ts     # 4-step Resource Request Algorithm & rollback
    │   ├── simulationEngine.ts    # Immutable step history, manual choice, analytics
    │   └── simulationTypes.ts     # Shared TypeScript interfaces
    ├── components/
    │   ├── layout/
    │   │   └── AppLayout.tsx      # Collapsible sidebar, mobile drawer, theme toggle
    │   ├── simulator/
    │   │   ├── AnalyticsPanel.tsx
    │   │   ├── ExplanationPanel.tsx
    │   │   ├── ProcessCardGrid.tsx
    │   │   ├── ResourcePoolPanel.tsx
    │   │   └── SafeSequenceBar.tsx
    │   └── ui/
    │       ├── Badge.tsx
    │       ├── Card.tsx
    │       ├── ConfirmDialog.tsx
    │       ├── MatrixTable.tsx
    │       └── Tooltip.tsx
    ├── context/
    │   └── SimulationContext.tsx  # Centralized state & LocalStorage sync
    ├── data/
    │   ├── presets.ts             # Optional classic examples & blank template
    │   └── quizQuestions.ts       # 22 verified practice & exam questions
    ├── pages/
    │   ├── AboutPage.tsx
    │   ├── DashboardPage.tsx
    │   ├── HistoryPage.tsx
    │   ├── LearnPage.tsx
    │   ├── QuizPage.tsx
    │   ├── ResourceRequestPage.tsx
    │   ├── SimulatorConfigPage.tsx
    │   ├── SimulatorEntryPage.tsx
    │   └── SimulatorRunPage.tsx
    ├── __tests__/
    │   └── App.test.tsx           # React Testing Library UI integration tests
    ├── test/
    │   └── setup.ts
    ├── utils/
    │   └── storage.ts
    ├── App.tsx
    ├── index.css
    └── main.tsx
```

---

## Algorithms Implemented

### 1. Banker's Safety Algorithm
1. Compute `Need[i][j] = Max[i][j] - Allocation[i][j]`.
2. Initialize `Work = Available` and `Finish[i] = false` for all processes.
3. Find an unfinished process `Pi` (`Finish[i] === false`) satisfying element-wise `Need[i][j] <= Work[j]` for every resource `j`.
4. Assume `Pi` completes and releases its allocated resources: `Work = Work + Allocation[i]`, `Finish[i] = true`, and append `Pi` to the safe sequence.
5. Repeat until all processes finish (**SAFE STATE**) or no eligible process remains (**UNSAFE STATE**).

### 2. Resource Request Algorithm
When process `Pi` submits `Request[i]`:
1. Check `Request[i] <= Need[i]`. If false → **REQUEST INVALID**.
2. Check `Request[i] <= Available`. If false → **REQUEST WAITING**.
3. Tentatively update:
   - `Available' = Available - Request[i]`
   - `Allocation'[i] = Allocation[i] + Request[i]`
   - `Need'[i] = Need[i] - Request[i]`
4. Run the Safety Algorithm on the temporary state. If safe → **REQUEST GRANTED** (commit). Otherwise → **REQUEST NOT GRANTED** (roll back to original matrices).

---

## Testing Instructions

Run the complete Vitest + React Testing Library suite:

```bash
npm test
```

This verifies:
- Classic safe/unsafe states, single-process/single-resource edge cases, multi-sequence detection, and invalid matrix dimension handling.
- All Resource Request paths (granted, invalid, waiting, unsafe with exact rollback, zero request, consecutive requests).
- Matrix validation rules, `Total` vs `Available` computation, and dimension resizing.
- UI flows including custom configurator validation, manual step-by-step rollback, quiz submission, and resource request evaluation.
