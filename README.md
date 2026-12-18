# MedGrid — Predictive Essential Medicine Inventory & Expiry-Prevention Grid

A frontend prototype for District Health Administrations to track essential medicine batches across Primary Health Centres (PHCs), forecast seasonal Dengue & Malaria surges, and identify near-expiry stock for redistribution before wastage.

> **Note:** This is a frontend-only prototype running on in-memory mock data (`src/data/mockData.ts`). No external backend, database, or cloud service is required.

---

## Features

- **Live Inventory Grid** — 7 PHCs across 3 districts (Anantapur, Kurnool, Chittoor), 10 essential medicines, 35 batch records with real-time status: `OK`, `Low Stock`, `Near Expiry` (≤60d), and `Expired`.
- **Filters & Search** — Filter by district, drug category, status, or search by medicine / PHC / batch number.
- **PHC Detail Panel** — Click any row to open a side drawer showing that PHC's full stock ledger, population served, and medical officer.
- **Surge Forecast** — 4-week Dengue & Malaria risk heatmap by district with recommended actions.
- **Redistribution Queue** — Near-expiry batches ranked by priority score (`quantity ÷ days-to-expiry`) with one-click dispatch simulation and toast notifications.
- **Interactive 3D Supply Mesh** — Draggable canvas visualization of warehouse, drug batch, and PHC nodes.
- **Landing Page** — Live ticker, workflow overview, and console entry.

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| Framework | React 18 + TypeScript |
| Build Tool | Vite |
| Styling | Tailwind CSS |
| Icons | `lucide-react` |
| Data Layer | Mock data (`src/data/mockData.ts`) |

---

## Project Structure

```text
project/
├── src/
│   ├── components/
│   │   ├── Landing.tsx             # Hero landing page & ticker
│   │   ├── Mesh3D.tsx              # Interactive 3D supply network canvas
│   │   ├── InventoryGrid.tsx       # Inventory table, summary strip & PHC drawer
│   │   ├── SurgeForecast.tsx       # Dengue/Malaria 4-week risk heatmap
│   │   └── RedistributionQueue.tsx # Priority queue & dispatched ledger
│   ├── data/
│   │   └── mockData.ts             # PHCs, drugs, inventory, batches, forecast
│   ├── lib/
│   │   └── status.ts               # Expiry calculations & status badges
│   ├── App.tsx                     # Main console shell & filter state
│   ├── main.tsx
│   └── index.css
├── index.html
├── package.json
├── tailwind.config.js
└── vite.config.ts
```

---

## Getting Started

### Prerequisites
- Node.js (v18+ recommended)
- npm

### Run Locally

```bash
cd project
npm install
npm run dev
```

Open **http://localhost:5173** in your browser.

### Build for Production

```bash
npm run build
npm run preview
```

---

## Logic Overview

### Batch Status Rules (`src/lib/status.ts`)
| Status | Condition |
| :--- | :--- |
| `Expired` | Days to expiry < 0 |
| `Near Expiry` | Days to expiry ≤ 60 |
| `Low Stock` | `stock < minThreshold` |
| `OK` | Otherwise |

### Redistribution Priority
`priority = quantity / max(1, daysToExpiry)`
- **≥ 25** → Critical
- **≥ 10** → High
- **< 10** → Standard

---

## Disclaimer

Prototype for demonstration only. Not a substitute for official drug registers (DVDMS / Nikshay-Aushadhi).
